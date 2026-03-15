import { useState } from "react";
import { useNavigate } from "react-router-dom";
import VoiceRecorder from "../components/VoiceRecorder";
import { motion } from "framer-motion";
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
    <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 70px)' }}>
      <motion.div 
        className="glass-card"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ textAlign: 'center', maxWidth: '500px' }}
      >
        <h2 style={{ marginBottom: '10px' }}>Speak or Upload Audio</h2>
        <p style={{ marginBottom: '40px' }}>Express yourself naturally to get personalized guidance.</p>

        <VoiceRecorder onAudioReady={setAudioBlob} />

        <button
          className="btn-primary"
          style={{ marginTop: "40px", width: '100%', padding: '16px' }}
          disabled={!audioBlob}
          onClick={handleAnalyze}
        >
          Analyze Emotion
        </button>
      </motion.div>
    </div>
  );
}

export default VoiceInput;
