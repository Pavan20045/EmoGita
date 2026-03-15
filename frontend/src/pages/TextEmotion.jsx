function TextEmotion() {
  const text = localStorage.getItem("transcribedText");

  return (
    <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 70px)' }}>
      <div className="glass-card" style={{ textAlign: 'center', maxWidth: '500px' }}>
        <h2>Interpreting Your Words</h2>

        <p style={{ fontStyle: "italic", marginTop: "16px", fontSize: "1.2rem", color: "var(--text-main)" }}>
          “{text || "No text available."}”
        </p>

        <p style={{ marginTop: "24px" }}>
          We will now analyze the emotional meaning of this text.
        </p>
      </div>
    </div>
  );
}

export default TextEmotion;
