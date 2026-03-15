import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../supabase";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  setSuccess("");

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    setError(error.message);
    return;
  }

  setSuccess("Login successful!");

  // 🔥 Force redirect after successful login
  if (data?.session) {
    navigate("/dashboard", { replace: true });
  }
};



  return (
    <div className="page">
      <div className="card">
        <h2>Welcome back</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p className="auth-error">{error}</p>}
          {success && <p style={{ color: "var(--success)" }}>{success}</p>}

          <button type="submit" className="primary-btn" style={{ width: '100%', padding: '16px' }}>
            Login
          </button>
        </form>

        <p className="form-footer">
          Don’t have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
