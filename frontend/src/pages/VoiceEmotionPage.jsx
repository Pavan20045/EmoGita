import { useState } from "react";
import VoiceRecorder from "../components/VoiceRecorder";
import EmotionDisplay from "../components/EmotionDisplay";
import { predictEmotion } from "../services/api";

function VoiceEmotionPage() {
    const [emotion, setEmotion] = useState("");

    const handleAudioStop = async (audioBlob) => {
        try {
            const result = await predictEmotion(audioBlob);
            console.log("API RESPONSE:", result);
            setEmotion(result?.prediction || "Unknown");
        } catch (err) {
            console.error("Axios error:", err);
            setEmotion("Backend response error");
        }
    };

    return (
        <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 70px)' }}>
            <div className="glass-card" style={{ textAlign: "center", maxWidth: "600px" }}>
                <h2 style={{ marginBottom: "30px" }}>Voice Emotion Detection</h2>
                <VoiceRecorder onAudioReady={handleAudioStop} />
                <div style={{ marginTop: "30px" }}>
                    <EmotionDisplay emotion={emotion} />
                </div>
            </div>
        </div>
    );
}

export default VoiceEmotionPage;
