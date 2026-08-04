import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profession, setProfession] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const API_BASE = process.env.REACT_APP_API_BASE || "https://pavanrocks2045-emogita-backend.hf.space";
      const response = await fetch(`${API_BASE}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, profession, description })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Registration failed");
        setIsLoading(false);
        return;
      }

      setSuccess("Account created successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      setError("Network error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h2>Create your account</h2>
        <p>This helps us personalize guidance for you</p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            required
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <select
            required
            value={profession}
            onChange={(e) => setProfession(e.target.value)}
          >
            <option value="">Your background / role</option>
            <option>Student</option>
            <option>Software / IT</option>
            <option>Healthcare</option>
            <option>Education</option>
            <option>Business / Startup</option>
            <option>Agriculture</option>
            <option>Government</option>
            <option>Freelancer</option>
            <option>Other</option>
          </select>

          <textarea
            required
            maxLength={500}
            placeholder="Briefly describe what you do"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <small>{description.length}/500</small>

          {error && <p className="auth-error">{error}</p>}
          {success && <p style={{ color: "var(--success)" }}>{success}</p>}

          <button type="submit" className="primary-btn" style={{ width: '100%', padding: '16px', marginTop: '10px' }} disabled={isLoading}>
            {isLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                <div className="loader-circle" style={{ width: '20px', height: '20px', borderWidth: '2px', borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }}></div>
                Creating Account...
              </div>
            ) : "Create Account"}
          </button>
        </form>

        <p className="form-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
