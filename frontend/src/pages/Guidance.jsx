import { useEffect, useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";

const API_BASE = process.env.REACT_APP_API_BASE || "https://pavanrocks2045-emogita-backend.hf.space";

// ─── SVG Icons ───────────────────────────────────────────────────────────────

const SpeakerIcon = () => (
  <svg viewBox="0 0 24 24">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="currentColor" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
);

const StopIcon = () => (
  <svg viewBox="0 0 24 24">
    <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="currentColor" />
  </svg>
);

const WaveBars = () => (
  <div className="tts-wave-bars">
    <div className="bar" />
    <div className="bar" />
    <div className="bar" />
    <div className="bar" />
  </div>
);

const Spinner = () => <div className="tts-spinner" />;

// ─── TTS Play Button Component ───────────────────────────────────────────────

function TTSButton({ text, emotion, recordId, token, currentAudioRef, onPlayStateChange }) {
  const [status, setStatus] = useState("idle"); // idle | loading | playing | error
  const [cachedAudioUrl, setCachedAudioUrl] = useState(null);
  const audioRef = useRef(null);

  const stopCurrent = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setStatus("idle");
    if (onPlayStateChange) onPlayStateChange(false);
  }, [onPlayStateChange]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  async function handleClick() {
    // If currently playing, stop
    if (status === "playing") {
      stopCurrent();
      return;
    }

    // If another audio is playing globally, stop it first
    if (currentAudioRef?.current && currentAudioRef.current !== stopCurrent) {
      currentAudioRef.current();
    }
    currentAudioRef.current = stopCurrent;

    // If we have cached audio, play immediately
    if (cachedAudioUrl) {
      playFromUrl(cachedAudioUrl);
      return;
    }

    // Generate new audio
    setStatus("loading");
    try {
      const res = await fetch(`${API_BASE}/tts-generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          text,
          emotion,
          record_id: recordId || null
        })
      });

      const data = await res.json();

      if (data.error) {
        console.error("TTS Error:", data.error);
        setStatus("error");
        setTimeout(() => setStatus("idle"), 3000);
        return;
      }

      // Create blob URL from base64 audio
      const audioBytes = atob(data.audio_b64);
      const audioArray = new Uint8Array(audioBytes.length);
      for (let i = 0; i < audioBytes.length; i++) {
        audioArray[i] = audioBytes.charCodeAt(i);
      }
      const blob = new Blob([audioArray], { type: "audio/mpeg" });
      const blobUrl = URL.createObjectURL(blob);

      setCachedAudioUrl(blobUrl);
      playFromUrl(blobUrl);
    } catch (err) {
      console.error("TTS Fetch Error:", err);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  }

  function playFromUrl(url) {
    const audio = new Audio(url);
    audioRef.current = audio;
    
    audio.onplay = () => {
      setStatus("playing");
      if (onPlayStateChange) onPlayStateChange(true);
    };
    audio.onended = () => {
      setStatus("idle");
      audioRef.current = null;
      if (onPlayStateChange) onPlayStateChange(false);
    };
    audio.onerror = () => {
      setStatus("error");
      audioRef.current = null;
      if (onPlayStateChange) onPlayStateChange(false);
      setTimeout(() => setStatus("idle"), 3000);
    };

    audio.play().catch(() => {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    });
  }

  const buttonClass = `tts-play-btn ${status}`;
  const title = status === "idle" ? "Listen to this guidance" 
    : status === "loading" ? "Generating audio..." 
    : status === "playing" ? "Stop playback"
    : "Retry";

  return (
    <button className={buttonClass} title={title} onClick={handleClick} type="button">
      {status === "idle" && <SpeakerIcon />}
      {status === "loading" && <Spinner />}
      {status === "playing" && <WaveBars />}
      {status === "error" && <SpeakerIcon />}
    </button>
  );
}

// ─── Guidance Page ───────────────────────────────────────────────────────────

function Guidance({ session }) {
  const [verses, setVerses] = useState([]);
  const [explanation, setExplanation] = useState("");
  const [verseReasons, setVerseReasons] = useState({});

  const token = session?.access_token;
  const currentAudioRef = useRef(null); // tracks the stop fn of whichever card is playing

  // Get the emotion and record ID for TTS
  const finalEmoRaw = localStorage.getItem("finalEmotion");
  const emotion = finalEmoRaw ? JSON.parse(finalEmoRaw)?.final_emotion : "neutral";
  const recordId = localStorage.getItem("emotionRecordId");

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
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
          <h2 className="font-serif text-gradient guidance-title">Bhagavad Gita Guidance</h2>
          <p style={{ fontSize: "1.2rem", color: "var(--text-muted)" }}>
            Selected verses aligned with your current emotional state
          </p>
        </div>

        {/* ---------- GLOBAL EXPLANATION ---------- */}
        {explanation && (
          <div style={{ position: "relative", background: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.2)", padding: "36px", borderRadius: "20px", marginBottom: "50px" }}>
            <TTSButton
              text={explanation}
              emotion={emotion}
              recordId={recordId}
              token={token}
              currentAudioRef={currentAudioRef}
            />
            <h3 className="font-serif" style={{ color: "var(--primary)", marginBottom: "16px", fontSize: "1.6rem", paddingRight: "50px" }}>Understanding Your Situation</h3>
            <div className="font-sans markdown-content" style={{ fontSize: "1.1rem", lineHeight: "1.8", color: "var(--text-main)", opacity: 0.9 }}>
              <ReactMarkdown>{explanation}</ReactMarkdown>
            </div>
          </div>
        )}

        {/* ---------- VERSES ---------- */}
        <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
          {verses.map((v, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.15 }} style={{ position: "relative", background: "rgba(45, 24, 16, 0.03)", border: "1px solid var(--surface-border)", padding: "36px", borderRadius: "24px" }}>
              <TTSButton
                text={`Chapter ${v.chapter}, Verse ${v.verse}. ${v.text}. ${verseReasons[idx] || ""}`}
                emotion={emotion}
                recordId={null}
                token={token}
                currentAudioRef={currentAudioRef}
              />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px", flexWrap: "wrap", gap: "10px", paddingRight: "50px" }}>
                <span className="font-serif" style={{ fontSize: "1.5rem", fontWeight: "700", color: "var(--primary)" }}>
                  Chapter {v.chapter}, Verse {v.verse}
                </span>

                {v.emotion && (
                  <span className="font-sans" style={{ background: "rgba(255, 107, 74, 0.15)", color: "var(--primary-end)", padding: "8px 16px", borderRadius: "20px", fontSize: "0.95rem", fontWeight: "600", textTransform: "capitalize" }}>
                    {v.emotion}
                  </span>
                )}
              </div>

              <p className="font-serif" style={{ fontSize: "1.35rem", lineHeight: "1.8", color: "var(--text-main)", marginBottom: "30px", fontStyle: "italic", borderLeft: "4px solid var(--primary)", paddingLeft: "24px" }}>"{v.text}"</p>

              {/* ---------- PER-VERSE REASON ---------- */}
              {verseReasons[idx] && (
                <div style={{ background: "rgba(45, 24, 16, 0.05)", padding: "24px", borderRadius: "16px", border: "1px solid rgba(45, 24, 16, 0.08)" }}>
                  <strong className="font-sans" style={{ color: "var(--text-muted)", display: "block", marginBottom: "10px", fontSize: "0.95rem", textTransform: "uppercase", letterSpacing: "1px" }}>Wisdom Insight</strong>
                  <div className="font-sans markdown-content" style={{ fontSize: "1.05rem", lineHeight: "1.7", color: "var(--text-main)" }}>
                    <ReactMarkdown>{verseReasons[idx]}</ReactMarkdown>
                  </div>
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
