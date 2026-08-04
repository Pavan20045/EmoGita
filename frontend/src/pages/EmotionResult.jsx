import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { motion } from "framer-motion";

const API_BASE = process.env.REACT_APP_API_BASE || "https://pavanrocks2045-emogita-backend.hf.space";

function EmotionResult({ session }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const voice = JSON.parse(localStorage.getItem("voiceEmotion"));
  const text = JSON.parse(localStorage.getItem("textEmotion"));
  const finalResult = JSON.parse(localStorage.getItem("finalEmotion"));

  if (!voice || !text || !finalResult) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 70px)' }}>
        <div className="glass-card" style={{ maxWidth: "500px", textAlign: "center" }}>
          <h2>No Emotion Data Found</h2>
        </div>
      </div>
    );
  }

  async function storeEmotion(adviceSummary) {
    if (!session) return;
    const transcribedText = localStorage.getItem("transcribedText");
    try {
      const res = await fetch(`${API_BASE}/store-emotion`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          transcribedText: transcribedText,
          advice_summary: adviceSummary,
          final_emotion: finalResult.final_emotion,
          emotion_probabilities: finalResult.fused_probabilities
        })
      });
      const data = await res.json();
      if (data.id) {
        localStorage.setItem("emotionRecordId", String(data.id));
      }
    } catch (err) {
      console.error("Emotion store error:", err);
    }
  }

  async function handleRag() {
    const transcribedText = localStorage.getItem("transcribedText");
    const finalemotion = finalResult.final_emotion;

    if (!transcribedText || !finalemotion) return;

    try {
      setIsLoading(true);

      const ragResponse = await fetch(`${API_BASE}/rag-gita`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session?.access_token || ""}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: transcribedText,
          emotion: finalemotion
        })
      });

      const ragData = await ragResponse.json();
      localStorage.setItem("gitaResults", JSON.stringify(ragData.results));

      const explainResponse = await fetch(
        `${API_BASE}/rag-gita-explain`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${session?.access_token || ""}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            text: transcribedText,
            emotion: finalemotion,
            verses: ragData.results,
            past_context: ragData.past_context
          })
        }
      );

      const explainData = await explainResponse.json();
      localStorage.setItem("gitaExplanation", explainData.explanation);

      await storeEmotion(explainData.explanation);

      navigate("/guidance");
    } catch (err) {
      console.error("RAG error:", err);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 70px)', padding: '40px 20px' }}>
      <motion.div className="glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: '650px', width: '100%' }}>
        <h2 style={{ textAlign: "center", marginBottom: "40px" }}>Analysis Result</h2>

        <div style={{ display: "flex", gap: "20px", marginBottom: "20px", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: "200px", background: "rgba(0,0,0,0.03)", padding: "24px", borderRadius: "16px", border: "1px solid var(--surface-border)", textAlign: "center" }}>
            <h3 style={{ fontSize: "1.05rem", color: "var(--text-muted)", marginBottom: "12px", letterSpacing: "0.5px", fontWeight: "700" }}>Voice Tone</h3>
            <p style={{ fontSize: "1.6rem", fontWeight: "600", color: "var(--text-main)", textTransform: "capitalize", margin: 0 }}>{voice.emotion}</p>
          </div>

          <div style={{ flex: 1, minWidth: "200px", background: "rgba(0,0,0,0.03)", padding: "24px", borderRadius: "16px", border: "1px solid var(--surface-border)", textAlign: "center" }}>
            <h3 style={{ fontSize: "1.05rem", color: "var(--text-muted)", marginBottom: "12px", letterSpacing: "0.5px", fontWeight: "700" }}>Text Meaning</h3>
            <p style={{ fontSize: "1.6rem", fontWeight: "600", color: "var(--text-main)", textTransform: "capitalize", margin: 0 }}>{text.emotion}</p>
          </div>
        </div>

        <div style={{ background: "linear-gradient(135deg, rgba(217, 119, 6, 0.1), rgba(5, 150, 105, 0.1))", padding: "30px", borderRadius: "16px", border: "1px solid rgba(217, 119, 6, 0.2)", textAlign: "center", margin: "30px 0 40px" }}>
          <h3 style={{ fontSize: "1.1rem", color: "var(--text-muted)", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "700" }}>True Emotion Detected</h3>
          <p className="font-serif text-gradient result-title">
            {finalResult.final_emotion}
          </p>
        </div>

        <button
          className="btn-primary"
          style={{ width: "100%", padding: "18px", fontSize: "1.15rem" }}
          onClick={handleRag}
          disabled={isLoading}
        >
          {isLoading ? (
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg className="loader-circle" style={{ width: '24px', height: '24px', marginRight: '12px', borderTopColor: 'white', borderWidth: '3px' }}></svg>
              Generating Guidance...
            </span>
          ) : "Get Bhagavad Gita Guidance"}
        </button>
      </motion.div>
    </div>
  );
}

export default EmotionResult;
