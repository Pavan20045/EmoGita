import os
import uuid
import warnings
import torch
import numpy as np
import torch.nn as nn
import whisper
from flask import Flask, request, jsonify
from flask_cors import CORS
from pydub import AudioSegment
from pydub.utils import which
import librosa
from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient
from qdrant_client.models import Filter, FieldCondition, MatchValue, VectorParams, Distance, PointStruct  # noqa: F401
from transformers import Wav2Vec2Processor, Wav2Vec2ForSequenceClassification
from transformers.utils import logging as hf_logging
from nltk.tokenize import word_tokenize
import google.generativeai as genai
from supabase import create_client, Client
from functools import wraps
from dotenv import load_dotenv
from flask import jsonify
from datetime import datetime
from collections import Counter
import nltk

try:
    nltk.data.find("tokenizers/punkt")
except LookupError:
    nltk.download("punkt")
    nltk.download("punkt_tab")

EMOTION_SCORE_MAP = {
    "happy": 1,
    "calm": 1,
    "neutral": 0,
    "sad": -1,
    "angry": -1,
    "fear": -1,
    "disgust": -1,
}

load_dotenv()

NEGATIVE_EMOTIONS = ["sad", "angry", "fear", "disgust"]
POSITIVE_EMOTIONS = ["happy", "calm"]
NEUTRAL_EMOTIONS = ["neutral"]

genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))

gemini_model = genai.GenerativeModel("gemini-2.5-flash")

# --------------------------------------------------
# ENV SETUP
# --------------------------------------------------

warnings.filterwarnings("ignore")
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
hf_logging.set_verbosity_error()

torch.manual_seed(42)
if torch.cuda.is_available():
    torch.cuda.manual_seed_all(42)

AudioSegment.converter = which("ffmpeg")

# --------------------------------------------------
# PATHS
# --------------------------------------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
VOICE_MODEL_PATH = os.path.join(BASE_DIR, "emotion_model.pth")
TEXT_MODEL_PATH = os.path.join(BASE_DIR, "lstm_text_emotion.pth")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# --------------------------------------------------
# DEVICE
# --------------------------------------------------

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# --------------------------------------------------
# TEXT MODEL DEFINITION
# --------------------------------------------------


class BiLSTMEmotion(nn.Module):
    def __init__(self, vocab_size, embed_dim, hidden_dim, output_dim):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, embed_dim, padding_idx=0)
        self.lstm = nn.LSTM(embed_dim, hidden_dim, batch_first=True, bidirectional=True)
        self.fc = nn.Linear(hidden_dim * 2, output_dim)

    def forward(self, x):
        embedded = self.embedding(x)
        _, (hidden, _) = self.lstm(embedded)
        hidden = torch.cat((hidden[-2], hidden[-1]), dim=1)
        return self.fc(hidden)


# --------------------------------------------------
# LOAD TEXT EMOTION MODEL
# --------------------------------------------------

text_checkpoint = torch.load(TEXT_MODEL_PATH, map_location=device)
text_vocab = text_checkpoint["vocab"]

text_model = BiLSTMEmotion(
    vocab_size=len(text_vocab), embed_dim=128, hidden_dim=128, output_dim=7
).to(device)

text_model.load_state_dict(text_checkpoint["model_state_dict"])
text_model.eval()

MAX_LEN = 100


def encode_text(text):
    tokens = word_tokenize(text.lower())
    encoded = [text_vocab.get(w, 1) for w in tokens]
    encoded = encoded[:MAX_LEN] + [0] * max(0, MAX_LEN - len(encoded))
    return torch.tensor(encoded).unsqueeze(0).to(device)


LABEL_MAP = {
    0: "Angry",
    1: "Disgust",
    2: "Fear",
    3: "Happiness",
    4: "Neutral",
    5: "Confidence",
    6: "Sadness",
}

# --------------------------------------------------
# LOAD VOICE EMOTION MODEL
# --------------------------------------------------

processor = Wav2Vec2Processor.from_pretrained("facebook/wav2vec2-base")

voice_model = Wav2Vec2ForSequenceClassification.from_pretrained(
    "facebook/wav2vec2-base", num_labels=7
)
voice_model.load_state_dict(torch.load(VOICE_MODEL_PATH, map_location=device))
voice_model.to(device)
voice_model.eval()

# --------------------------------------------------
# LOAD WHISPER
# --------------------------------------------------

whisper_model = whisper.load_model(
    "base", device="cuda" if torch.cuda.is_available() else "cpu"
)
# --------------------------------------------------
# SUPABASE SETUP
# --------------------------------------------------
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
# --------------------------------------------------
# FLASK APP
# --------------------------------------------------

app = Flask(__name__)
# Allow CORS for all domains, or restrict using FRONTEND_URL env var if provided
frontend_url = os.environ.get("FRONTEND_URL", "*")
CORS(app, resources={r"/*": {"origins": frontend_url}})
# --------------------------------------------------
# AUTH DECORATOR
# --------------------------------------------------


def require_auth(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization")

        if not auth_header:
            return jsonify({"error": "Authorization header missing"}), 401

        token = auth_header.replace("Bearer ", "")

        try:
            user = supabase.auth.get_user(token).user
            request.user = user
        except Exception:
            return jsonify({"error": "Invalid or expired token"}), 401

        return f(*args, **kwargs)

    return wrapper


# ---------------- RAG SETUP ----------------

QDRANT_URL = os.getenv("Cluster_End_point")
QDRANT_API_KEY = os.getenv("Api_Key")

qdrant_client = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY)
RAG_COLLECTION = "emogita_gita"
USER_REFLECTIONS_COLLECTION = "user_reflections"

# Initialize Embedder (This downloads the model if you don't have it)
print("Loading embedding model...")
rag_embedder = SentenceTransformer("all-MiniLM-L6-v2")
print("Model loaded.")

# Initialize User Context Collection
try:
    qdrant_client.get_collection(USER_REFLECTIONS_COLLECTION)
except Exception:
    print(f"Attempting to create collection {USER_REFLECTIONS_COLLECTION}...")
    try:
        qdrant_client.create_collection(
            collection_name=USER_REFLECTIONS_COLLECTION,
            vectors_config=VectorParams(size=384, distance=Distance.COSINE),
        )
    except Exception as e:
        if "already exists" not in str(e).lower():
            raise e

# --------------------------------------------------
# ROUTES
# --------------------------------------------------


@app.route("/", methods=["GET"])
def health_check():
    return jsonify({"status": "ok", "message": "EmoGita API is running on Hugging Face Spaces!"})

@app.route("/predict", methods=["POST"])
def predict_voice_emotion():
    if "audio_data" not in request.files:
        return jsonify({"error": "No audio file provided"}), 400

    uid = str(uuid.uuid4())
    webm = os.path.join(UPLOAD_FOLDER, f"{uid}.webm")
    wav = os.path.join(UPLOAD_FOLDER, f"{uid}.wav")

    request.files["audio_data"].save(webm)

    audio = AudioSegment.from_file(webm)
    audio = audio.set_frame_rate(16000).set_channels(1).set_sample_width(2)
    audio.export(wav, format="wav")

    waveform, _ = librosa.load(wav, sr=16000)
    inputs = processor(waveform, sampling_rate=16000, return_tensors="pt", padding=True)

    with torch.no_grad():
        logits = voice_model(inputs["input_values"].to(device)).logits
        probs = torch.softmax(logits, dim=1).cpu().numpy()[0]

    pred = int(probs.argmax())

    return jsonify({"emotion": LABEL_MAP[pred], "probabilities": probs.tolist()})


# --------------------------------------------------
# SPEECH TO TEXT ROUTE
# --------------------------------------------------
@app.route("/speech-to-text", methods=["POST"])
def speech_to_text():
    if "audio_data" not in request.files:
        return jsonify({"error": "No audio file provided"}), 400

    uid = str(uuid.uuid4())
    webm = os.path.join(UPLOAD_FOLDER, f"{uid}_stt.webm")
    wav = os.path.join(UPLOAD_FOLDER, f"{uid}_stt.wav")

    request.files["audio_data"].save(webm)

    audio = AudioSegment.from_file(webm)
    audio = audio.set_frame_rate(16000).set_channels(1)
    audio.export(wav, format="wav")

    result = whisper_model.transcribe(wav)

    return jsonify({"text": result["text"].strip()})


# --------------------------------------------------
# TEXT EMOTION ROUTE
# --------------------------------------------------
@app.route("/text-emotion", methods=["POST"])
def text_emotion():
    data = request.get_json()
    if not data or "text" not in data:
        return jsonify({"error": "Text not provided"}), 400

    with torch.no_grad():
        input_tensor = encode_text(data["text"])
        logits = text_model(input_tensor)
        probs = torch.softmax(logits, dim=1).cpu().numpy()[0]

    pred = int(probs.argmax())

    return jsonify({"emotion": LABEL_MAP[pred], "probabilities": probs.tolist()})


# --------------------------------------------------
# FUSION
# --------------------------------------------------

VOICE_WEIGHT = 0.8
TEXT_WEIGHT = 0.2


def fuse_emotions(voice_probs, text_probs):
    fused = [
        VOICE_WEIGHT * v + TEXT_WEIGHT * t for v, t in zip(voice_probs, text_probs)
    ]
    idx = int(torch.tensor(fused).argmax().item())
    return LABEL_MAP[idx], fused


# --------------------------------------------------
# FUSE EMOTION ROUTE
# --------------------------------------------------
@app.route("/fuse-emotion", methods=["POST"])
def fuse_emotion():
    data = request.get_json()

    if not data or "voice" not in data or "text" not in data:
        return jsonify({"error": "Voice and text emotion data required"}), 400

    voice_probs = data["voice"]["probabilities"]
    text_probs = data["text"]["probabilities"]

    if len(voice_probs) != 7 or len(text_probs) != 7:
        return jsonify({"error": "Invalid probability vector"}), 400

    final_emotion, fused_probs = fuse_emotions(voice_probs, text_probs)

    return jsonify({"final_emotion": final_emotion, "fused_probabilities": fused_probs})


# --------------------------------------------------
# STORE EMOTION HISTORY
# --------------------------------------------------
@app.route("/store-emotion", methods=["POST"])
@require_auth
def store_emotion():
    data = request.get_json()

    if not data or "final_emotion" not in data or "emotion_probabilities" not in data:
        return jsonify({"error": "Invalid payload"}), 400

    transcribed_text = data.get("transcribedText")

    supabase.table("emotion_history").insert(
        {
            "user_id": request.user.id,
            "final_emotion": data["final_emotion"],
            "emotion_probabilities": data["emotion_probabilities"],
        }
    ).execute()

    if transcribed_text:
        vector = rag_embedder.encode(transcribed_text).tolist()
        point_id = str(uuid.uuid4())
        
        qdrant_client.upsert(
            collection_name=USER_REFLECTIONS_COLLECTION,
            points=[
                PointStruct(
                    id=point_id,
                    vector=vector,
                    payload={
                        "user_id": request.user.id,
                        "text": transcribed_text,
                        "emotion": data["final_emotion"],
                        "created_at": datetime.now().isoformat()
                    }
                )
            ]
        )

    return jsonify({"status": "stored"}), 201


@app.route("/emotion-analytics")
@require_auth
def emotion_analytics():
    try:
        user_id = request.user.id

        response = (
            supabase.table("emotion_history")
            .select("final_emotion, created_at")
            .eq("user_id", user_id)
            .order("created_at", desc=False)
            .execute()
        )

        data = response.data

        if not data:
            return jsonify(
                {
                    "stability_score": 50,
                    "trend": "stable",
                    "consecutive_negative": 0,
                    "total_entries": 0,
                }
            )

        scores = [
            EMOTION_SCORE_MAP.get(entry.get("final_emotion", "").lower(), 0) if entry.get("final_emotion") else 0 for entry in data
        ]

        total = len(scores)

        # Stability score based on positive vs negative emotions
        # Average score is between -1 and 1. Normalize to 0-100 scale.
        avg_score = np.mean(scores)
        stability_score = int(((avg_score + 1) / 2) * 100)
        stability_score = max(0, min(100, stability_score))

        # Trend detection using moving average
        window = 5
        if total >= window * 2:
            recent_avg = np.mean(scores[-window:])
            previous_avg = np.mean(scores[-2 * window : -window])

            if recent_avg > previous_avg:
                trend = "improving"
            elif recent_avg < previous_avg:
                trend = "declining"
            else:
                trend = "stable"
        else:
            trend = "stable"

        # Consecutive negative detection
        consecutive_negative = 0
        for score in reversed(scores):
            if score < 0:
                consecutive_negative += 1
            else:
                break

        return jsonify(
            {
                "stability_score": stability_score,
                "trend": trend,
                "consecutive_negative": consecutive_negative,
                "total_entries": total,
            }
        )
    except Exception as e:
        import traceback
        print("ERROR IN emotion_analytics:", e)
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route("/emotion-trend")
@require_auth
def emotion_trend():
    try:
        user_id = request.user.id

        response = (
            supabase.table("emotion_history")
            .select("final_emotion, created_at")
            .eq("user_id", user_id)
            .order("created_at", desc=False)
            .execute()
        )

        data = response.data

        if not data:
            return jsonify([])

        scores = [
            EMOTION_SCORE_MAP.get(entry.get("final_emotion", "").lower(), 0) if entry.get("final_emotion") else 0 for entry in data
        ]

        trend_data = []

        for i in range(len(scores)):
            subset = scores[: i + 1]
            
            # Calculate stability for this subset using same logic
            avg_score = np.mean(subset)
            stability = int(((avg_score + 1) / 2) * 100)
            stability = max(0, min(100, stability))

            # Use index `i` plus date to keep lines unique even if on same day
            trend_data.append({"date": data[i]["created_at"][:10], "score": stability, "index": i})

        return jsonify(trend_data)
    except Exception as e:
        import traceback
        print("ERROR IN emotion_trend:", e)
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route("/emotion-history-summary")
@require_auth
def emotion_history_summary():
    try:
        user_id = request.user.id

        response = (
            supabase.table("emotion_history")
            .select("final_emotion, created_at")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .limit(10)
            .execute()
        )

        data = response.data

        summaries = []

        for entry in data:
            emotion = entry.get("final_emotion", "Unknown")

            summaries.append(
                {
                    "date": entry["created_at"][:10] if "created_at" in entry else "Unknown",
                    "emotion": emotion,
                    "summary": f"You were feeling {emotion} during this reflection.",
                    "verse_reference": "Bhagavad Gita",
                }
            )

        return jsonify(summaries)
    except Exception as e:
        import traceback
        print("ERROR IN emotion_history_summary:", e)
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# --------------------------------------------------
# GET EMOTION HISTORY
# --------------------------------------------------
@app.route("/emotion-history", methods=["GET"])
@require_auth
def get_emotion_history():
    limit = int(request.args.get("limit", 30))

    response = (
        supabase.table("emotion_history")
        .select("final_emotion, emotion_probabilities, created_at")
        .eq("user_id", request.user.id)
        .order("created_at", desc=True)
        .limit(limit)
        .execute()
    )

    return jsonify(response.data), 200


# --------------------------------------------------
# RAG - BHAGAVAD GITA
# --------------------------------------------------
@app.route("/rag-gita", methods=["POST"])
@require_auth
def search_gita():
    try:
        data = request.get_json()

        if not data or "text" not in data:
            return jsonify({"error": "text is required"}), 400

        query_text = data["text"].strip()
        emotion = data.get("emotion", "Neutral")

        # 🔹 Emotion-augmented query
        augmented_query = (
            f"The user is experiencing {emotion}. Their situation is: {query_text}"
        )

        query_vector = rag_embedder.encode(augmented_query).tolist()

        # Try to find relevant past context to return alongside verses
        past_context_texts = []
        try:
            native_query_vec = rag_embedder.encode(query_text).tolist()
            past_context_results = qdrant_client.search(
                collection_name=USER_REFLECTIONS_COLLECTION,
                query_vector=native_query_vec,
                query_filter=Filter(
                    must=[FieldCondition(key="user_id", match=MatchValue(value=request.user.id))]
                ),
                limit=2,
                with_payload=True,
            )
            for hit in past_context_results:
                past_context_texts.append(f"Previously felt {hit.payload.get('emotion')}: {hit.payload.get('text')}")
        except Exception as e:
            print(f"Warning: Past Context Qdrant Error: {e}")

        results = qdrant_client.search(
            collection_name=RAG_COLLECTION,
            query_vector=query_vector,
            limit=5,
            with_payload=True,
        )

        verses = []
        for hit in results:
            verses.append(
                {
                    "chapter": hit.payload.get("chapter"),
                    "verse": hit.payload.get("verse"),
                    "text": hit.payload.get("text"),
                    "emotion": hit.payload.get("emotion"),
                    "score": hit.score,
                }
            )

        return jsonify({"status": "success", "results": verses, "past_context": past_context_texts})

    except Exception as e:
        print("RAG Error:", e)
        return jsonify({"error": str(e)}), 500


@app.route("/rag-gita-explain", methods=["POST"])
@require_auth
def rag_gita_explain():
    try:
        data = request.get_json()

        user_text = data.get("text")
        emotion = data.get("emotion")
        verses = data.get("verses")
        past_context = data.get("past_context", [])

        if not user_text or not emotion or not verses:
            return jsonify({"error": "Missing required fields"}), 400

        verses_text = "\n".join(
            [f"Chapter {v['chapter']}, Verse {v['verse']}: {v['text']}" for v in verses]
        )

        context_str = ""
        if past_context:
            context_str = "\n\nRelevant past reflections from the user:\n" + "\n".join(past_context)

        prompt = f"""
You are an empathetic spiritual guide inspired by the Bhagavad Gita.

User situation:
"{user_text}"

Detected emotional state:
"{emotion}"{context_str}

Relevant Bhagavad Gita verses:
{verses_text}

Instructions:
1. Reflect the user's situation in simple words.
2. If relevant past reflections are provided, acknowledge them softly to show you understand their ongoing journey. Empathize with how their feelings might be evolving or repeating based on the past.
3. Explain how the Bhagavad Gita verses relate to this situation.
4. Provide calm, practical guidance inspired by Krishna.
5. Keep the tone compassionate and non-preachy.
6. Do not quote verses excessively; explain their meaning.

Structure the response as:
- Understanding the situation
- Gita-based guidance
- Practical takeaway
- Do not give excessive philosophical discourse; focus on actionable insights and keep the explanation concise.
"""

        response = gemini_model.generate_content(prompt)

        return jsonify({"status": "success", "explanation": response.text})

    except Exception as e:
        print("Gemini RAG Explain Error:", e)
        return jsonify({"error": str(e)}), 500


@app.route("/rag-gita-verse-explain", methods=["POST"])
@require_auth
def rag_gita_verse_explain():
    try:
        data = request.get_json()

        user_text = data.get("text")
        emotion = data.get("emotion")
        verse = data.get("verse")

        if not user_text or not emotion or not verse:
            return jsonify({"error": "Missing required fields"}), 400

        prompt = f"""
You are a compassionate spiritual guide inspired by the Bhagavad Gita.

User situation:
"{user_text}"

User emotional state:
"{emotion}"

Bhagavad Gita verse:
Chapter {verse["chapter"]}, Verse {verse["verse"]}:
"{verse["text"]}"

Task:
Explain in 1–2 sentences why this verse is relevant to the user's situation
and emotional state. Be clear, supportive, and practical.
"""

        response = gemini_model.generate_content(prompt)

        return jsonify({"reason": response.text.strip()})

    except Exception as e:
        print("Verse Explain Error:", e)
        return jsonify({"error": str(e)}), 500


# --------------------------------------------------
# RUN
# --------------------------------------------------

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 7860))
    app.run(host="0.0.0.0", port=port, debug=False)
