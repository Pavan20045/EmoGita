import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
import "./Navbar.css";

function Navbar({ session }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Logout error:", error.message);
        return;
      }

      // Redirect to landing page
      navigate("/", { replace: true });

    } catch (err) {
      console.error("Unexpected logout error:", err);
    }
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">EmoGita</Link>

      <div className="nav-actions">
        {!session ? (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="nav-link">Register</Link>
          </>
        ) : (
          <>
            <span className="nav-user">
              {session.user.email}
            </span>

            <button
              className="nav-link logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
