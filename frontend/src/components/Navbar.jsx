import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
import "./Navbar.css";

function Navbar({ session }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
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

            <button className="nav-link logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
