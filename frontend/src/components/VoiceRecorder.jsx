import { useState, useRef } from "react";

function VoiceRecorder({ onAudioReady }) {
  const [recording, setRecording] = useState(false);
  const [fileName, setFileName] = useState("");
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream);
    chunksRef.current = [];

    mediaRecorderRef.current.ondataavailable = (e) => {
      chunksRef.current.push(e.data);
    };

    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      setFileName("Recorded Audio");
      onAudioReady(blob);
    };

    mediaRecorderRef.current.start();
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current.stop();
    setRecording(false);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    onAudioReady(file);
  };

  return (
    <div style={{ textAlign: "center" }}>
      <div className={`mic-container ${recording ? "recording" : ""}`}>
        <svg className="mic-icon" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
            <line x1="12" y1="19" x2="12" y2="23"></line>
            <line x1="8" y1="23" x2="16" y2="23"></line>
        </svg>
      </div>

      <button
        className="primary-btn"
        onClick={recording ? stopRecording : startRecording}
      >
        {recording ? "Stop Recording" : "Start Recording"}
      </button>

      <div style={{ margin: "16px 0", color: "#9ca3af" }}>OR</div>

      <label className="primary-btn" style={{ cursor: "pointer" }}>
        Upload Audio
        <input type="file" accept="audio/*" hidden onChange={handleFileUpload} />
      </label>

      {fileName && (
        <p style={{ marginTop: "10px", fontSize: "14px" }}>
          Selected: <strong>{fileName}</strong>
        </p>
      )}
    </div>
  );
}

export default VoiceRecorder;
