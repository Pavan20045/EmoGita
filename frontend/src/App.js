import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

import Landing from "./pages/Landing";
import VoiceInput from "./pages/VoiceInput";
import Processing from "./pages/Processing";
import EmotionResult from "./pages/EmotionResult";
import Guidance from "./pages/Guidance";
import NotFound from "./pages/NotFound";
import Navbar from "./components/Navbar";
import TextEmotion from "./pages/TextEmotion";

import Register from "./pages/Register";
import Login from "./pages/Login";
import ProfileOnboarding from "./pages/ProfileOnboarding";

import "./styles/app.css";

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session on refresh
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    // Listen for login/logout
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) return null; // avoid flicker

  return (
    <BrowserRouter>
      <Navbar session={session} />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/text-emotion" element={<TextEmotion />} />
        <Route path="/processing" element={<Processing />} />

        {/* Auth Routes */}
        <Route
          path="/register"
          element={!session ? <Register /> : <Navigate to="/" />}
        />

        <Route
          path="/login"
          element={!session ? <Login /> : <Navigate to="/" />}
        />

        {/* Protected Routes */}
        <Route
          path="/voice"
          element={session ? <VoiceInput /> : <Navigate to="/login" />}
        />

        <Route
          path="/emotion"
          element={
            session ? (
              <EmotionResult session={session} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/guidance"
          element={
            session ? (
              <Guidance session={session} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/onboarding/profile"
          element={
            session ? <ProfileOnboarding /> : <Navigate to="/login" />
          }
        />

        {/* Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
