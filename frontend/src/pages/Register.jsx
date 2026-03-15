import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../supabase";

function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profession, setProfession] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password
    });

    if (authError) {
      setError(authError.message);
      return;
    }

    if (!data?.user) {
      setError("Registration failed. Please try again.");
      return;
    }

    const { error: profileError } = await supabase
      .from("user_profiles")
      .insert({
        user_id: data.user.id,
        email,
        profession_category: profession,
        work_description: description
      });

    if (profileError) {
      setError(profileError.message);
      return;
    }

    setSuccess("Account created successfully!");

    setTimeout(() => {
      navigate("/");
    }, 1200);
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            required
            minLength={8}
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

          <button type="submit" className="primary-btn" style={{ width: '100%', padding: '16px', marginTop: '10px' }}>
            Create Account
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
