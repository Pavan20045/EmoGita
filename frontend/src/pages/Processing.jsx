import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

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
    <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 70px)' }}>
      <motion.div 
        className="glass-card" 
        style={{ textAlign: 'center', maxWidth: '440px', padding: '50px 40px' }}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <h2 style={{ marginBottom: "16px", fontSize: "1.8rem" }}>Understanding You</h2>
        <p style={{ color: "var(--text-muted)", fontSize: "1.05rem", marginBottom: "40px" }}>Analyzing voice and language together...</p>
        
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="loader-circle" style={{ width: '64px', height: '64px', borderWidth: '4px' }}></div>
        </div>
      </motion.div>
    </div>
  );
}

export default Processing;
