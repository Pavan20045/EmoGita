# EmoGita: Emotionally Aware Guidance System

EmoGita is a multimodal artificial intelligence application designed to detect user emotions through voice and text inputs, correlate those emotions with a user's situational context, and deliver empathetic, personalized advice sourced directly from the ancient wisdom of the Bhagavad Gita.

---

## 1. System Overview 

### 1.1 What is EmoGita?
EmoGita serves as a digital spiritual guide. Rather than offering generic chat responses, it actively listens to the user. By evaluating the acoustic properties of a user's voice (pitch, prosody, intonation) alongside the semantic meaning of their transcribed words, EmoGita forms a nuanced understanding of their emotional state (e.g., Sadness, Fear, Anger, Happiness). 

It then cross-references this state with the Bhagavad Gita's verses using semantic vector search and employs a large language model (LLM) to synthesize a calming, deeply personalized response. This response is then spoken back to the user with an emotional tone matching the situation.

### 1.2 The User Journey
1.  **Authentication**: The user logs into the React SPA frontend securely via Supabase.
2.  **Interaction**: The user records their current struggle/situation using their microphone.
3.  **Inference**:
    *   The frontend streams the audio to the Hugging Face Flask backend.
    *   The backend transcribes the audio and simultaneously predicts the user's emotion.
4.  **Retrieval**: Using the detected emotion and transcribed situation, the system fetches relevant historical context about the user, along with the 5 most applicable verses from the Bhagavad Gita.
5.  **Generation & Playback**: A Generative AI model acts as "Krishna" to offer advice. The advice is synthesized into emotional speech and played back to the user on the dashboard.
6.  **Analytics**: The entire session is logged, contributing to the user's mental health analytics dashboard (tracking emotional stability and trends over time).

---

## 2. Technical Architecture 

### 2.1 The Technology Stack
*   **Frontend**: React.js, Framer Motion (Animations), Recharts (Data Visualization), hosted on **Vercel**.
*   **Backend API**: Python, Flask, Gunicorn, Docker, hosted on **Hugging Face Spaces**.
*   **Machine Learning**:
    *   **Audio Emotion**: Hugging Face `Wav2Vec2` (Fine-tuned).
    *   **Text Emotion**: Custom PyTorch Bidirectional LSTM (BiLSTM).
    *   **Speech-to-Text**: OpenAI `whisper`.
    *   **Text-to-Speech**: `edge-tts`.
    *   **Generative Advice**: Google `gemini-2.5-flash`.
*   **Databases**:
    *   **Supabase (PostgreSQL)**: Handles JWT Authentication, Relational analytics (`emotion_history`), and Blob storage for TTS audio.
    *   **Qdrant (Vector Store)**: Embeds and retrieves the Bhagavad Gita verses (`emogita_gita`) and the user's past reflections (`user_reflections`).

### 2.2 System Data Flow
1.  **`/predict`**: Vercel sends a `.webm` audio buffer to Hugging Face. The audio is converted to `wav (16kHz)` and fed through the Wav2Vec2 model to output a 7D voice emotion probability tensor.
2.  **`/speech-to-text`**: The same audio is passed to Whisper base, returning a standard text string.
3.  **`/text-emotion`**: The Whisper string is tokenized and passed into the BiLSTM to output a 7D text emotion probability tensor.
4.  **`/fuse-emotion`**: A mathematical fusion of `0.8 * Voice + 0.2 * Text` identifies the dominant state.
5.  **`/rag-gita` & `/rag-gita-explain`**: The string and emotion are embedded via `Sentence-Transformers`. Qdrant calculates Cosine Similarity to find nearest neighbors, passing the retrieved JSON to Gemini 2.5 Flash.
6.  **`/store-emotion`**: The finalized advice, transcript, and emotion probabilities are shipped via the `supabase-py` client into PostgreSQL. Edge-TTS converts the Gemini string into `.mp3` object storage.

---

## 3. Component Breakdown & Design Rationale

This section outlines **what** each modular function of the project performs, and **why** that specific methodology was chosen over alternatives.

### 3.1 Audio Transcription (Speech-to-Text)
*   **Implementation**: OpenAI's `whisper` (Base Model) running locally on the Hugging Face Docker container.
*   **Rationale / Why Not Others?**: Cloud APIs (like Google Cloud STT or AWS Transcribe) require recurring network latency and scale costs. `whisper` runs natively on the CPU/GPU, eliminating API dependency while preserving massive open-source accuracy across varied accents and background noises. The "base" model was chosen over "large" to fit within Hugging Face's 16GB free-tier RAM ceiling securely.

### 3.2 Emotion Recognition Fusion Engine (Voice + Text)
*   **Implementation**: A custom fine-tuned `facebook/wav2vec2-base` model handles acoustic properties, while a custom PyTorch BiLSTM handles semantic properties. The final emotional decision is a weighted fusion of both probabilities (80% Voice, 20% Text).
*   **Rationale / Why Not Others?**: Why not use a massive multimodal LLM (like GPT-4o)? Multimodal LLMs are incredibly slow and API-restricted. Voice carries immediate emotional timber (prosody, tears, anger volume) that text alone cannot capture, while text carries context (sarcasm vs genuine fear). By fusing two specialized, lightweight, local differential models, we achieve low-latency inference on standard hardware.

### 3.3 Vector Search & Retrieval-Augmented Generation (RAG)
*   **Implementation**: Qdrant Vector Database coupled with `sentence-transformers/all-MiniLM-L6-v2`.
*   **Rationale / Why Not Others?**: Pinecone and Milvus were evaluated, but **Qdrant** was explicitly chosen for its powerful **Payload Filtering**. Because EmoGita stores historical user reflections in the same database (`user_reflections`), it must actively filter out vectors belonging to *other* users in milliseconds using `FieldCondition(key="user_id")`. Qdrant excels at filtering combined with vector similarity. The `all-MiniLM-L6-v2` embedding model was chosen because generating 384-dimensional embeddings is significantly faster for live conversations than heavier 1536-dimensional models (like `text-embedding-ada-002`).

### 3.4 Sentient Guidance Generation (LLM)
*   **Implementation**: Google Gemini 2.5 Flash API.
*   **Rationale / Why Not Others?**: Generating large conversational text chunks requires an LLM. Running a local Llama-3 8B model would fatally exhaust the 16GB RAM limit on Hugging Face when combined with Whisper and Wav2Vec2. Gemini 2.5 Flash was selected strictly for its "Flash" moniker—it delivers sub-second time-to-first-token inference, ensuring the user doesn't wait awkwardly after speaking.

### 3.5 Emotional Text-to-Speech (Audio Playback)
*   **Implementation**: `edge-tts` (Microsoft Edge native synthesis proxy) with dynamic prosody mapping based on emotional context.
*   **Rationale / Why Not Others?**: We extensively prototyped localized VITS (Coqui XTTS v2) and SpeechT5 for emotional voice cloning. However, localized TTS models often suffer from "robotic" halting, slow synthesis thresholds, and high GPU VRAM crashes during simultaneous user requests. `edge-tts` is lightweight, highly robust, and most importantly, we mapped its pitch (`+15Hz`/`-10Hz`) and speech rate (`+25%`) dynamically to the user's incoming emotion to simulate deep empathy, achieving production-grade vocal fidelity instantly.

### 3.6 User Auth, Persistence, & Analytics Storage
*   **Implementation**: Supabase (PostgreSQL Auth & Buckets).
*   **Rationale / Why Not Others?**: Firebase is a popular alternative, but NoSQL databases struggle with complex time-series aggregations. Because EmoGita renders an **Emotion Analytics Dashboard** (charting rolling averages, consecutive negative trends, and stability matrices on the backend), PostgreSQL allows us to rapidly query structured SQL blocks (`ORDER BY created_at DESC`). Furthermore, Supabase's integrated S3-compatible Buckets allow us to securely stream the generated TTs MP3 files natively.

---

## 4. Quick API Reference

The Flask application wraps these architectural decisions into a standard REST API.

*   `POST /register` & `POST /login`: Proxy endpoints invoking Supabase GoTrue Auth.
*   `POST /predict`: Ingests `.webm`, invokes Wav2Vec2, returns dominant acoustic emotion array.
*   `POST /speech-to-text`: Ingests `.webm`, invokes Whisper, returns raw `text`.
*   `POST /text-emotion`: Ingests string, invokes BiLSTM, returns semantic emotional array.
*   `POST /fuse-emotion`: A mathematical fusion reducer of the two ML probability matrices.
*   `POST /rag-gita`: Takes text/emotion, queries Qdrant (`emogita_gita` and user histories), and returns top-K vector matches formatting the Book, Chapter, and Verse.
*   `POST /rag-gita-explain`: Marshals retrieved verses into Gemini 2.5 Flash prompting framework.
*   `POST /store-emotion`: Persists telemetry to Supabase, generates the Edge-TTS MP3, and stores it in the `tts-audio` bucket for historic playback.
*   `GET /emotion-analytics`: Renders mathematical mental-health velocity (stability score 0-100) back to the React UI context.

---

## 5. Deployment / Execution

### Starting the PyTorch Backend Space
1. Ensure `ffmpeg` is natively installed on the host.
2. Initialize virtual environment: `python -m venv venv`
3. Include `.pth` binaries for `emotion_model` and `lstm_text_emotion`.
4. Run `pip install -r requirements.txt`.
5. Specify `.env` (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `Cluster_End_point`, `Api_Key`).
6. Launch API server: `gunicorn -w 1 -b 0.0.0.0:5000 app:app` (or `python app.py`).

### Starting the React UI
1. Initialize node: `npm install`
2. Specify `.env` (`REACT_APP_API_BASE` pointing to Hugging Face direct space URL, `REACT_APP_SUPABASE_URL`, `REACT_APP_SUPABASE_ANON_KEY`).
3. Deploy SPA to vercel: `npm run build` or start locally via `npm run start`.
