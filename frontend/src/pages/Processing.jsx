import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Processing() {
  const navigate = useNavigate();

  useEffect(() => {
    const start = Date.now();

    const interval = setInterval(() => {
      const result = localStorage.getItem("finalEmotion");
      const elapsed = Date.now() - start;

      if (result && elapsed > 1500) {
        clearInterval(interval);
        navigate("/emotion");
      }
    }, 300);

    return () => clearInterval(interval);
  }, [navigate]);

  return (
    <div className="processing-bg">
      <div className="processing-card">
        <h2>Understanding You</h2>
        <p>Analyzing voice and language together…</p>
        <div className="loader-circle"></div>
      </div>
    </div>
  );
}

export default Processing;
