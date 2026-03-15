import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../supabase";
import { motion } from "framer-motion";
import "./Navbar.css";

function Navbar({ session }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Logout error:", error.message);
        return;
      }
      navigate("/", { replace: true });
    } catch (err) {
      console.error("Unexpected logout error:", err);
    }
  };

  return (
    <motion.nav 
      className="navbar"
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
    >
      <Link to="/" className="logo font-serif">
        <span className="text-gradient">EmoGita</span>
      </Link>

      <div className="nav-actions">
        {!session ? (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="btn-primary" style={{ padding: "10px 24px", fontSize: "0.95rem" }}>Get Started</Link>
          </>
        ) : (
          <>
            {location.pathname !== "/dashboard" && (
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
            )}
            
            <div className="nav-user-badge">
              <span className="user-email">{session.user.email.split('@')[0]}</span>
            </div>

            <button
              className="nav-link logout-btn"
              onClick={handleLogout}
            >
              Sign Out
            </button>
          </>
        )}
      </div>
    </motion.nav>
  );
}

export default Navbar;
