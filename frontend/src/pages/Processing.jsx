import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const slokas = [
  {
    text: "You have a right to perform your prescribed duty, but you are not entitled to the fruits of action.",
    ref: "Bhagavad Gita 2.47"
  },
  {
    text: "For him who has conquered the mind, the mind is the best of friends; but for one who has failed to do so, his mind will remain the greatest enemy.",
    ref: "Bhagavad Gita 6.6"
  },
  {
    text: "A person is said to be established in self-realization and is called a yogi when he is fully satisfied by virtue of acquired knowledge and realization.",
    ref: "Bhagavad Gita 6.8"
  }
];

function Processing() {
  const navigate = useNavigate();
  const [currentSloka, setCurrentSloka] = useState(0);

  useEffect(() => {
    // Sloka rotator
    const slokaInterval = setInterval(() => {
      setCurrentSloka((prev) => (prev + 1) % slokas.length);
    }, 4000); // changes every 4 seconds

    const start = Date.now();
    const processInterval = setInterval(() => {
      const result = localStorage.getItem("finalEmotion");
      const elapsed = Date.now() - start;

      // Minimum wait time is 2.5s to assure users see the processing
      if (result && elapsed > 2500) {
        clearInterval(processInterval);
        navigate("/emotion");
      }
    }, 300);

    return () => {
      clearInterval(slokaInterval);
      clearInterval(processInterval);
    };
  }, [navigate]);

  return (
    <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 70px)' }}>
      <motion.div 
        className="glass-card" 
        style={{ textAlign: 'center', maxWidth: '500px', padding: '50px 40px' }}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <h2 style={{ marginBottom: "16px", fontSize: "1.8rem" }}>Understanding You</h2>
        <p style={{ color: "var(--text-muted)", fontSize: "1.05rem", marginBottom: "40px" }}>Analyzing voice and language together...</p>
        
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px' }}>
          <div className="loader-circle" style={{ width: '64px', height: '64px', borderWidth: '4px' }}></div>
        </div>

        {/* Sloka Placeholder Area */}
        <div style={{ minHeight: '120px', position: 'relative' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSloka}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              style={{ position: 'absolute', width: '100%' }}
            >
              <p className="font-serif" style={{ fontSize: '1.2rem', color: 'var(--text-main)', fontStyle: 'italic', marginBottom: '16px' }}>
                "{slokas[currentSloka].text}"
              </p>
              <p style={{ fontWeight: '600', color: 'var(--primary-mid)', fontSize: '0.9rem' }}>
                — {slokas[currentSloka].ref}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

export default Processing;
