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
        <div>
            <h2>Voice Emotion Detection</h2>
            <VoiceRecorder onStop={handleAudioStop} />
            <EmotionDisplay emotion={emotion} />
        </div>
    );
}

export default VoiceEmotionPage;
