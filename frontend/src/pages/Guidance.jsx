import { useEffect, useState } from "react";

function Guidance() {
  const [verses, setVerses] = useState([]);
  const [explanation, setExplanation] = useState("");
  const [verseReasons, setVerseReasons] = useState({});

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
        const res = await fetch(
          "http://127.0.0.1:5000/rag-gita-verse-explain",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: localStorage.getItem("transcribedText"),
              emotion: JSON.parse(
                localStorage.getItem("finalEmotion")
              ).final_emotion,
              verse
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
      <div className="page">
        <div className="card">
          <h2>No Guidance Found</h2>
          <p>Please try again after emotion analysis.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card large">
        <h2>Bhagavad Gita Guidance</h2>
        <p className="subtitle">
          Selected verses aligned with your emotional state
        </p>

        {/* ---------- GLOBAL EXPLANATION ---------- */}
        {explanation && (
          <div className="guidance-explanation">
            <h3>Understanding Your Situation</h3>
            <p style={{ whiteSpace: "pre-line" }}>
              {explanation}
            </p>
          </div>
        )}

        {/* ---------- VERSES ---------- */}
        <div className="gita-list">
          {verses.map((v, idx) => (
            <div key={idx} className="gita-verse-card">
              <div className="gita-header">
                <span className="gita-ref">
                  Chapter {v.chapter}, Verse {v.verse}
                </span>

                {v.emotion && (
                  <span className="gita-emotion">
                    Emotion: {v.emotion}
                  </span>
                )}
              </div>

              <p className="gita-text">{v.text}</p>

              {/* ---------- PER-VERSE REASON ---------- */}
              {verseReasons[idx] && (
                <div className="verse-reason">
                  <strong>Why this verse:</strong>
                  <p>{verseReasons[idx]}</p>
                </div>
              )}

              <div className="gita-score">
                Relevance Score: {(v.score * 100).toFixed(2)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Guidance;
