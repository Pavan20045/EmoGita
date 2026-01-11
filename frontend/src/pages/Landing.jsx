import { useNavigate } from "react-router-dom";

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="card">
        <h1>EmoGita</h1>
        <p>
          An emotion-aware guidance system inspired by the Bhagavad Gita.
          Speak freely. Be understood. Receive clarity.
        </p>

        <ul>
          <li>Voice-based emotion understanding</li>
          <li>Context-aware interpretation</li>
          <li>Gita-based personalized guidance</li>
        </ul>

        <button
          className="primary-btn"
          onClick={() => navigate("/voice")}
        >
          Begin
        </button>
      </div>
    </div>
  );
}

export default Landing;
