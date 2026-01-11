import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <div>
      <h1>EmoGita</h1>
      <button onClick={() => navigate("/voice")}>
        Start Voice Emotion Detection
      </button>
    </div>
  );
}

export default Home;
