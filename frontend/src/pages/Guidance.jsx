import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:5000";

function Guidance({ session }) {
  const [verses, setVerses] = useState([]);
  const [explanation, setExplanation] = useState("");
  const [verseReasons, setVerseReasons] = useState({});

  const token = session?.access_token;

  useEffect(() => {
    const storedVerses = localStorage.getItem("gitaResults");
    const storedExplanation = localStorage.getItem("gitaExplanation");

    if (storedVerses) {
      setVerses(JSON.parse(storedVerses));
    }

    if (storedExplanation) {
      setExplanation(storedExplanation);
    }
  }, []);

  // ---------- FETCH PER-VERSE REASONING ----------
  useEffect(() => {
    async function fetchVerseReason(verse, index) {
      try {
        const text = localStorage.getItem("transcribedText");
        const finalEmo = localStorage.getItem("finalEmotion");
        
        if(!text || !finalEmo) return;
        
        const res = await fetch(
          `${API_BASE}/rag-gita-verse-explain`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
              text: text,
              emotion: JSON.parse(finalEmo).final_emotion,
              verse: verse
            })
          }
        );

        const data = await res.json();

        setVerseReasons(prev => ({
          ...prev,
          [index]: data.reason
        }));
      } catch (err) {
        console.error("Verse reason error:", err);
      }
    }

    if (verses.length > 0) {
      verses.forEach((v, idx) => {
        fetchVerseReason(v, idx);
      });
    }
  }, [verses]);

  if (!verses || verses.length === 0) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 70px)' }}>
        <div className="glass-card" style={{ maxWidth: "500px", textAlign: "center" }}>
          <h2>No Guidance Found</h2>
          <p>Please try again after emotion analysis.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ padding: '40px 20px', maxWidth: '950px', margin: '0 auto' }}>
      <motion.div className="glass-card" style={{ maxWidth: '100%', padding: '50px 40px' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div style={{ textAlign: "center", marginBottom: "50px" }}>
          <h2 className="font-serif text-gradient" style={{ fontSize: "3rem", marginBottom: "12px" }}>Bhagavad Gita Guidance</h2>
          <p style={{ fontSize: "1.2rem", color: "var(--text-muted)" }}>
            Selected verses aligned with your current emotional state
          </p>
        </div>

        {/* ---------- GLOBAL EXPLANATION ---------- */}
        {explanation && (
          <div style={{ background: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.2)", padding: "36px", borderRadius: "20px", marginBottom: "50px" }}>
            <h3 className="font-serif" style={{ color: "var(--primary)", marginBottom: "16px", fontSize: "1.6rem" }}>Understanding Your Situation</h3>
            <p className="font-sans" style={{ whiteSpace: "pre-line", fontSize: "1.1rem", lineHeight: "1.8", color: "var(--text-main)", margin: 0, opacity: 0.9 }}>
              {explanation}
            </p>
          </div>
        )}

        {/* ---------- VERSES ---------- */}
        <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
          {verses.map((v, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.15 }} style={{ background: "rgba(0,0,0,0.25)", border: "1px solid var(--surface-border)", padding: "36px", borderRadius: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px", flexWrap: "wrap", gap: "10px" }}>
                <span className="font-serif" style={{ fontSize: "1.5rem", fontWeight: "700", color: "var(--primary)" }}>
                  Chapter {v.chapter}, Verse {v.verse}
                </span>

                {v.emotion && (
                  <span className="font-sans" style={{ background: "rgba(13, 148, 136, 0.15)", color: "var(--secondary)", padding: "8px 16px", borderRadius: "20px", fontSize: "0.95rem", fontWeight: "600", textTransform: "capitalize" }}>
                    {v.emotion}
                  </span>
                )}
              </div>

              <p className="font-serif" style={{ fontSize: "1.35rem", lineHeight: "1.8", color: "var(--text-main)", marginBottom: "30px", fontStyle: "italic", borderLeft: "4px solid var(--primary)", paddingLeft: "24px" }}>"{v.text}"</p>

              {/* ---------- PER-VERSE REASON ---------- */}
              {verseReasons[idx] && (
                <div style={{ background: "rgba(255,255,255,0.03)", padding: "24px", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <strong className="font-sans" style={{ color: "var(--text-muted)", display: "block", marginBottom: "10px", fontSize: "0.95rem", textTransform: "uppercase", letterSpacing: "1px" }}>Wisdom Insight</strong>
                  <p className="font-sans" style={{ margin: 0, fontSize: "1.05rem", lineHeight: "1.7", color: "var(--text-main)" }}>{verseReasons[idx]}</p>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default Guidance;
