function EmotionCard({ emotion, confidence }) {
  return (
    <div className="glass-card">
      <h3>{emotion}</h3>
      <p>Confidence: {confidence}</p>
    </div>
  );
}

export default EmotionCard;
