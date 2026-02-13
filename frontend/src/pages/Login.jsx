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

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        setError(error.message);
        return;
      }

      setSuccess("Login successful!");
      setTimeout(() => {
        navigate("/");
      }, 1000);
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

            {error && <p style={{ color: "#dc2626" }}>{error}</p>}
            {success && <p style={{ color: "#16a34a" }}>{success}</p>}

            <button type="submit" className="primary-btn">
              Login
            </button>
          </form>

          <p style={{ marginTop: "16px", fontSize: "14px" }}>
            Don’t have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </div>
    );
  }

  export default Login;
