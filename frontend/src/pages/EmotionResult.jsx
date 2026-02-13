import { useNavigate } from "react-router-dom";
import { useState } from "react";

function EmotionResult({ session }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const voice = JSON.parse(localStorage.getItem("voiceEmotion"));
  const text = JSON.parse(localStorage.getItem("textEmotion"));
  const finalResult = JSON.parse(localStorage.getItem("finalEmotion"));

  if (!voice || !text || !finalResult) {
    return (
      <div className="page">
        <div className="card">
          <h2>No Emotion Data Found</h2>
        </div>
      </div>
    );
  }

  const emotionLabels = [
    "Angry",
    "Disgust",
    "Fear",
    "Happiness",
    "Neutral",
    "Confidence",
    "Sadness"
  ];

  async function storeEmotion() {
    try {
      await fetch("http://127.0.0.1:5000/store-emotion", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          final_emotion: finalResult.final_emotion,
          emotion_probabilities: finalResult.fused_probabilities
        })
      });
    } catch (err) {
      console.error("Emotion store error:", err);
    }
  }

  async function handleRag() {
    const transcribedText = localStorage.getItem("transcribedText");
    const finalemotion = finalResult.final_emotion;

    if (!transcribedText || !finalemotion) return;

    try {
      setIsLoading(true); // START LOADING

      await storeEmotion();

      const ragResponse = await fetch("http://127.0.0.1:5000/rag-gita", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: transcribedText,
          emotion: finalemotion
        })
      });

      const ragData = await ragResponse.json();

      localStorage.setItem(
        "gitaResults",
        JSON.stringify(ragData.results)
      );

      const explainResponse = await fetch(
        "http://127.0.0.1:5000/rag-gita-explain",
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${session.access_token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            text: transcribedText,
            emotion: finalemotion,
            verses: ragData.results
          })
        }
      );

      const explainData = await explainResponse.json();

      localStorage.setItem(
        "gitaExplanation",
        explainData.explanation
      );

      navigate("/guidance");
    } catch (err) {
      console.error("RAG error:", err);
    } finally {
      setIsLoading(false); // STOP LOADING
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h2>Emotion Analysis Result</h2>

        <div className="emotion-section">
          <h3>Voice-Based Emotion</h3>
          <p className="emotion-main">{voice.emotion}</p>
        </div>

        <div className="emotion-section">
          <h3>Text-Based Emotion</h3>
          <p className="emotion-main">{text.emotion}</p>
        </div>

        <div className="emotion-section final">
          <h3>Final Fused Emotion</h3>
          <p className="emotion-main final-emotion">
            {finalResult.final_emotion}
          </p>
        </div>

        <div style={{ marginTop: "30px", textAlign: "center" }}>
          <button
            className="primary-btn"
            onClick={handleRag}
            disabled={isLoading}
          >
            {isLoading
              ? "Generating Guidance..."
              : "Get Bhagavad Gita Guidance"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmotionResult;
