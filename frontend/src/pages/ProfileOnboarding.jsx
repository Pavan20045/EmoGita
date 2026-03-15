import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ProfileOnboarding() {
  const navigate = useNavigate();

  const [profession, setProfession] = useState("");
  const [experience, setExperience] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const profile = {
      profession_category: profession,
      experience_level: experience,
      work_description: description
    };

    localStorage.setItem("userProfile", JSON.stringify(profile));
    navigate("/voice");
  };

  return (
    <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 70px)' }}>
      <div className="glass-card" style={{ maxWidth: '600px', width: '100%' }}>
        <h2 style={{ marginBottom: "20px" }}>Tell us about your background</h2>

      <form onSubmit={handleSubmit}>
        <label>Profession / Background</label>
        <select
          required
          value={profession}
          onChange={(e) => setProfession(e.target.value)}
        >
          <option value="">Select</option>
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

        <label>Experience Level (optional)</label>
        <select
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
        >
          <option value="">Select</option>
          <option>Student</option>
          <option>Entry-level (0–2 years)</option>
          <option>Mid-level (3–7 years)</option>
          <option>Senior (8+ years)</option>
        </select>

        <label>Brief description of your work or studies</label>
        <textarea
          required
          maxLength={500}
          placeholder="Briefly describe what you do..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <small style={{ display: "block", textAlign: "right", color: "var(--text-muted)", marginTop: "8px" }}>{description.length}/500</small>

        <button type="submit" className="primary-btn" style={{ width: '100%', marginTop: '20px' }}>Continue</button>
      </form>
      </div>
    </div>
  );
}
