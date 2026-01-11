import { useState } from "react";
import { useNavigate } from "react-router-dom";
import VoiceRecorder from "../components/VoiceRecorder";
import {
  sendAudioForVoiceEmotion,
  speechToText,
  textEmotion,
  fuseEmotion,
} from "../services/api";

function VoiceInput() {
  const navigate = useNavigate();
  const [audioBlob, setAudioBlob] = useState(null);

  const handleAnalyze = async () => {
    if (!audioBlob) return;

    localStorage.clear();
    navigate("/processing");

    try {
      const voiceRes = await sendAudioForVoiceEmotion(audioBlob);
      localStorage.setItem("voiceEmotion", JSON.stringify(voiceRes));

      const sttRes = await speechToText(audioBlob);
      localStorage.setItem("transcribedText", sttRes.text);

      const textRes = await textEmotion(sttRes.text);
      localStorage.setItem("textEmotion", JSON.stringify(textRes));

      const fusedRes = await fuseEmotion(voiceRes, textRes);
      localStorage.setItem("finalEmotion", JSON.stringify(fusedRes));
    } catch (err) {
      console.error(err);
      localStorage.setItem(
        "finalEmotion",
        JSON.stringify({ final_emotion: "Error" })
      );
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h2>Speak or Upload Audio</h2>

        <VoiceRecorder onAudioReady={setAudioBlob} />

        <button
          className="primary-btn"
          style={{ marginTop: "20px" }}
          disabled={!audioBlob}
          onClick={handleAnalyze}
        >
          Analyze Emotion
        </button>
      </div>
    </div>
  );
}

export default VoiceInput;
