function EmotionDisplay({ emotion }) {
  if (!emotion) return null;

  return <h3>Detected Emotion: {emotion}</h3>;
}

export default EmotionDisplay;
