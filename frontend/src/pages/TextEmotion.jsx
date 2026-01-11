function TextEmotion() {
  const text = localStorage.getItem("transcribedText");

  return (
    <div className="page">
      <div className="card">
        <h2>Interpreting Your Words</h2>

        <p style={{ fontStyle: "italic", marginTop: "12px" }}>
          “{text}”
        </p>

        <p style={{ marginTop: "20px" }}>
          We will now analyze the emotional meaning of this text.
        </p>
      </div>
    </div>
  );
}

export default TextEmotion;
