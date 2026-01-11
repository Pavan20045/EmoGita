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
      <div className={recording ? "mic recording" : "mic"}>🎙</div>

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
