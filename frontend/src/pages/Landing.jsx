import { Link } from "react-router-dom";

function Landing() {
  return (
    <div className="landing-container">

      {/* HERO SECTION */}
      <section className="hero">
        <h1>EmoGita</h1>
        <p className="hero-subtitle">
          Emotion-Aware Guidance Inspired by the Bhagavad Gita
        </p>

        <p className="hero-description">
          Speak your thoughts. Let AI understand your emotions.
          Receive personalized wisdom rooted in timeless philosophy.
        </p>

        <div className="hero-buttons">
          <Link to="/register" className="primary-btn">
            Join Emogita
          </Link>

          <Link to="/login" className="secondary-btn">
            Login
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-it-works">
        <h2>How EmoGita Works</h2>

        <div className="steps">
          <div className="step-card">
            <div className="step-icon">🎤</div>
            <h3>1. Speak Freely</h3>
            <p>
              Record your voice or describe your situation.
              We analyze both tone and words.
            </p>
          </div>

          <div className="step-card">
            <div className="step-icon">🧠</div>
            <h3>2. Emotion Detection</h3>
            <p>
              Our AI combines speech and text signals
              to understand your true emotional state.
            </p>
          </div>

          <div className="step-card">
            <div className="step-icon">📖</div>
            <h3>3. Personalized Guidance</h3>
            <p>
              Receive context-aware Bhagavad Gita wisdom
              aligned with your emotional journey.
            </p>
          </div>
        </div>
      </section>

      {/* WHY EMOGITA */}
      <section className="why-section">
        <h2>Why EmoGita?</h2>

        <div className="why-grid">

          <div className="why-card">
            <h3>Emotion-Driven Recommendations</h3>
            <p>
              The app does not show random verses. It analyzes the user’s emotional tone
              and suggests Gita verses that directly address their current emotional state.
            </p>
          </div>

          <div className="why-card">
            <h3>Voice Interaction</h3>
            <p>
              Users speak naturally — no typing required. The app understands their
              feelings through speech analysis, making it intuitive and accessible.
            </p>
          </div>

          <div className="why-card">
            <h3>Multilingual Support</h3>
            <p>
              EmoGita translates recommended verses into multiple languages,
              increasing accessibility for diverse users.
            </p>
          </div>

          <div className="why-card">
            <h3>Audio Delivery of Wisdom</h3>
            <p>
              Instead of just text, the app offers spoken guidance, enhancing engagement
              and making the content easier to absorb.
            </p>
          </div>

          <div className="why-card">
            <h3>Practical Emotional Support</h3>
            <p>
              It bridges traditional spiritual teachings with modern emotional
              wellbeing tools, offering actionable insights for real-time challenges.
            </p>
          </div>

        </div>
      </section>


      {/* FINAL CTA */}
      <section className="cta-section">
        <div className="cta-card">
          <h2>Begin Your Inner Journey Today</h2>
          <p>
            Let emotion-aware intelligence guide you with timeless wisdom.
            Experience clarity, balance, and calm — one conversation at a time.
          </p>

          <Link to="/register" className="cta-btn">
            Create Your Account
          </Link>
        </div>
      </section>

    </div>
  );
}

export default Landing;
