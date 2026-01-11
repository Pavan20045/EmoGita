import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import VoiceInput from "./pages/VoiceInput";
import Processing from "./pages/Processing";
import EmotionResult from "./pages/EmotionResult";
import Guidance from "./pages/Guidance";
import NotFound from "./pages/NotFound";
import Navbar from "./components/Navbar";
import TextEmotion from "./pages/TextEmotion";
import "./styles/app.css";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/voice" element={<VoiceInput />} />
        <Route path="/processing" element={<Processing />} />
        <Route path="/emotion" element={<EmotionResult />} />
        <Route path="/guidance" element={<Guidance />} />
        <Route path="/text-emotion" element={<TextEmotion />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
