import { useNavigate } from "react-router-dom";
import { fetchGitaVerses } from "../api/ragApi";

function EmotionResult() {
  const navigate = useNavigate();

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

  // ---------------- RAG HANDLER (NEW) ----------------
  async function handleRag() {
    const transcribedText = localStorage.getItem("transcribedText");
    const finalemotion = finalResult.final_emotion;
    if (!transcribedText || !finalemotion) return;

    try {
      const ragResponse = await fetchGitaVerses(transcribedText, finalemotion);

      localStorage.setItem(
        "gitaResults",
        JSON.stringify(ragResponse.results)
      );

      const explainResponse = await fetch(
        "http://127.0.0.1:5000/rag-gita-explain",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: transcribedText,
            emotion: finalemotion,
            verses: ragResponse.results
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
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h2>Emotion Analysis Result</h2>

        {/* ---------------- VOICE EMOTION ---------------- */}
        <div className="emotion-section">
          <h3>Voice-Based Emotion</h3>
          <p className="emotion-main">{voice.emotion}</p>

          <div className="emotion-bars">
            {voice.probabilities.map((p, i) => (
              <div key={i} className="bar-row">
                <span>{emotionLabels[i]}</span>
                <div className="bar">
                  <div
                    className="bar-fill"
                    style={{ width: `${(p * 100).toFixed(1)}%` }}
                  />
                </div>
                <span>{(p * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* ---------------- TEXT EMOTION ---------------- */}
        <div className="emotion-section">
          <h3>Text-Based Emotion</h3>
          <p className="emotion-main">{text.emotion}</p>

          <div className="emotion-bars">
            {text.probabilities.map((p, i) => (
              <div key={i} className="bar-row">
                <span>{emotionLabels[i]}</span>
                <div className="bar">
                  <div
                    className="bar-fill"
                    style={{ width: `${(p * 100).toFixed(1)}%` }}
                  />
                </div>
                <span>{(p * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* ---------------- FINAL EMOTION ---------------- */}
        <div className="emotion-section final">
          <h3>Final Fused Emotion</h3>
          <p className="emotion-main final-emotion">
            {finalResult.final_emotion}
          </p>
        </div>

        {/* ---------------- RAG ACTION ---------------- */}
        <div style={{ marginTop: "30px", textAlign: "center" }}>
          <button className="primary-btn" onClick={handleRag}>
            Get Bhagavad Gita Guidance
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmotionResult;
