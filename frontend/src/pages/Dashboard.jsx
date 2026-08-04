import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { useNavigate } from "react-router-dom";

import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

const API_BASE = process.env.REACT_APP_API_BASE || "https://pavanrocks2045-emogita-backend.hf.space";

export default function Dashboard({ session }) {
  const [analytics, setAnalytics] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedReflection, setSelectedReflection] = useState(null);
  const [dashAudioStatus, setDashAudioStatus] = useState("idle"); // idle | loading | playing
  const dashAudioRef = useRef(null);

  const navigate = useNavigate();
  const token = session?.access_token;

  useEffect(() => {
    if (!token) return;

    async function fetchData() {
      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [analyticsRes, trendRes, historyRes] = await Promise.all([
          fetch(`${API_BASE}/emotion-analytics`, { headers }),
          fetch(`${API_BASE}/emotion-trend`, { headers }),
          fetch(`${API_BASE}/emotion-history-summary`, { headers }),
        ]);

        if (!analyticsRes.ok) throw new Error("Analytics fetch failed");

        const analyticsData = await analyticsRes.json();
        const trendDataRaw = trendRes.ok ? await trendRes.json() : [];
        const historyData = historyRes.ok ? await historyRes.json() : [];

        // Add zero-width spaces based on the index to make the dates strictly unique 
        // to Recharts without affecting their visual display. This fixes the Tooltip hover glitch.
        const trendData = trendDataRaw.map((item, idx) => ({
            ...item,
            uniqueDate: item.date + "\u200B".repeat(idx)
        }));

        setAnalytics(analyticsData);
        setTrendData(trendData);
        setHistory(historyData);
      } catch (err) {
        console.error("Dashboard Fetch Error Pipeline:", err);
        setError(`Unable to load dashboard data. ${err.message}`);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [token]);

  if (loading) {
    return (
      <div className="loader-wrapper" style={{ height: "100vh" }}>
        <div className="loader-circle"></div>
      </div>
    );
  }

  if (error) {
    return <div className="page-container"><p style={{ color: 'var(--danger)', textAlign: 'center' }}>{error}</p></div>;
  }

  if (!analytics) return null;

  const stability = analytics.stability_score || 0;

  // New Score color logic (Higher is better, meaning more positive)
  const stabilityColor =
    stability >= 75
      ? "#059669" // vibrant emerald for heavily positive
      : stability >= 50
      ? "#2563eb" // blue for standard/neutral
      : stability >= 25
      ? "#7c3aed" // purple for leaning negative
      : "#dc2626"; // red for highly negative

  return (
    <div className="page-container" style={{ maxWidth: '1400px' }}>
      
      {/* HEADER SECTION */}
      <motion.div
        className="glass-card"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px", flexWrap: "wrap", gap: "20px", padding: '30px 40px' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <h1 className="font-serif text-gradient dashboard-title">
            Welcome back, {session.user.email.split('@')[0]}
          </h1>
          <p style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-muted)' }}>
            Track your emotional clarity and Bhagavad Gita insights.
          </p>
        </div>

        <motion.button
          className="btn-primary"
          style={{ padding: "16px 32px" }}
          whileHover={{ scale: 1.05, boxShadow: "0 8px 25px rgba(255, 107, 74, 0.4)" }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate("/voice")}
        >
          <svg style={{ width: "20px", height: "20px", marginRight: "10px", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }} viewBox="0 0 24 24">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
            <line x1="12" y1="19" x2="12" y2="23"></line>
            <line x1="8" y1="23" x2="16" y2="23"></line>
          </svg>
          Record Reflection
        </motion.button>
      </motion.div>

      {/* THREE PILLAR STATS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', marginBottom: '30px' }}>
        
        {/* SCORE CARD */}
        <motion.div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '30px' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div>
                <h3 style={{ color: 'var(--text-muted)', fontSize: '1.05rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px', fontWeight: '700' }}>Positivity Index</h3>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '150px' }}>
                  {analytics.total_entries > 0 ? 'Your ratio of positive emotional states.' : 'Start a reflection to view your score.'}
                </p>
            </div>
            {analytics.total_entries > 0 ? (
              <div style={{ position: "relative" }}>
                <svg width="120" height="120">
                  <circle cx="60" cy="60" r="45" stroke="var(--surface-border)" strokeWidth="10" fill="none" />
                  <circle
                    cx="60"
                    cy="60"
                    r="45"
                    stroke={stabilityColor}
                    strokeWidth="10"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 45}
                    strokeDashoffset={(2 * Math.PI * 45) - (stability / 100) * (2 * Math.PI * 45)}
                    strokeLinecap="round"
                    transform="rotate(-90 60 60)"
                    style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
                  />
                </svg>
                <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center" }}>
                  <h2 style={{ margin: 0, fontSize: '1.6rem', color: 'var(--text-main)' }}>{stability}</h2>
                </div>
              </div>
            ) : (
              <div style={{ width: '120px', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="120" height="120">
                  <circle cx="60" cy="60" r="45" stroke="var(--surface-border)" strokeWidth="10" fill="none" />
                </svg>
                <div style={{ position: 'absolute', textAlign: 'center' }}>
                  <span style={{ fontSize: '1.4rem', color: 'var(--text-muted)', fontWeight: '300' }}>—</span>
                </div>
              </div>
            )}
        </motion.div>

        {/* TREND CARD */}
        <motion.div className="glass-card" style={{ padding: '30px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '1.05rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '15px', fontWeight: '700' }}>Current Trend</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ 
                    background: analytics.trend === 'improving' ? 'rgba(5, 150, 105, 0.1)' : analytics.trend === 'declining' ? 'rgba(220, 38, 38, 0.1)' : 'rgba(71, 85, 105, 0.1)',
                    color: analytics.trend === 'improving' ? '#059669' : analytics.trend === 'declining' ? '#dc2626' : '#475569',
                    padding: '12px', borderRadius: '12px'
                }}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        {analytics.trend === 'improving' && <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline> }
                        {analytics.trend === 'improving' && <polyline points="17 6 23 6 23 12"></polyline> }
                        {analytics.trend === 'declining' && <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline> }
                        {analytics.trend === 'declining' && <polyline points="17 18 23 18 23 12"></polyline> }
                        {analytics.trend === 'stable' && <line x1="4" y1="12" x2="20" y2="12"></line>}
                        {analytics.trend === 'stable' && <polyline points="14 6 20 12 14 18"></polyline>}
                    </svg>
                </div>
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.8rem', textTransform: 'capitalize' }}>{analytics.trend || "stable"}</h2>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Over the last few sessions</p>
                </div>
            </div>
        </motion.div>

        {/* TOTAL CARD */}
         <motion.div className="glass-card" style={{ padding: '30px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '1.05rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '15px', fontWeight: '700' }}>Journey Milestones</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ background: 'rgba(255, 153, 102, 0.15)', color: 'var(--secondary-start)', padding: '12px', borderRadius: '12px' }}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                    </svg>
                </div>
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.8rem' }}>{analytics.total_entries || 0}</h2>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Total Reflections Logged</p>
                </div>
            </div>
        </motion.div>

      </div>

       {/* NEGATIVE ALERT */}
       {analytics.consecutive_negative >= 3 && (
        <motion.div 
            initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
            style={{ background: "rgba(220, 38, 38, 0.05)", border: "1px solid rgba(220, 38, 38, 0.3)", padding: "24px 30px", borderRadius: "16px", marginBottom: "30px", color: "#b91c1c", display: 'flex', alignItems: 'center', gap: '16px' }}
        >
          <div style={{ background: 'rgba(220,38,38,0.1)', padding: '10px', borderRadius: '50%' }}>
            <svg style={{ width: '28px', height: '28px', color: '#dc2626' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <div>
              <h3 style={{ margin: '0 0 4px 0', color: '#b91c1c', fontSize: '1.2rem', fontWeight: '700' }}>Noticeable Emotional Strain</h3>
              <p style={{ margin: 0, color: '#991b1b', fontWeight: '500' }}>You’ve experienced {analytics.consecutive_negative} consecutive challenging reflections recently. Please remember to take care of yourself.</p>
          </div>
        </motion.div>
      )}

      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 7fr) minmax(0, 5fr)', gap: '30px' }}>
          {/* TREND GRAPH */}
          <motion.div className="glass-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: "30px" }}>
              <h2 className="font-serif text-gradient-secondary" style={{ fontSize: "1.8rem", margin: 0, display: 'inline-block' }}>Emotional Positivity Trend</h2>
            </div>
            
            <ResponsiveContainer width="100%" height={360}>
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary-start)" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="var(--primary-start)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                {/* Use the unique date with invisible characters so Recharts Tooltips don't merge identical string dates */}
                <XAxis 
                    dataKey="uniqueDate" 
                    stroke="var(--text-muted)" 
                    tickLine={false} 
                    axisLine={false} 
                    tick={{ fontSize: 12 }} 
                    dy={10} 
                />
                <YAxis stroke="var(--text-muted)" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(255, 249, 240, 0.9)', borderColor: 'var(--surface-border)', borderRadius: '12px', color: 'var(--text-main)', backdropFilter: 'blur(8px)' }} 
                    itemStyle={{ color: 'var(--primary-start)', fontWeight: 'bold' }} 
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="var(--primary-start)"
                  strokeWidth={4}
                  fillOpacity={1}
                  fill="url(#colorTrend)"
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* HISTORY */}
          <motion.div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <h2 className="font-serif text-gradient" style={{ fontSize: "1.8rem", marginBottom: "24px", display: 'inline-block' }}>Recent History</h2>
            
            {history.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <p style={{ color: "var(--text-muted)", textAlign: "center", fontStyle: 'italic' }}>No reflections yet. Complete your first session to see insights here.</p>
              </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", overflowY: "auto", paddingRight: '10px', maxHeight: '380px' }}>
                {history.map((item, index) => (
                    <div key={index} onClick={() => setSelectedReflection(item)} style={{ 
                        padding: "20px", background: "rgba(255,255,255,0.02)", 
                        borderRadius: "16px", border: "1px solid var(--surface-border)", 
                        transition: 'transform 0.2s', cursor: 'pointer' 
                    }} className="history-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <strong style={{ color: "var(--text-muted)", fontSize: "0.85rem", letterSpacing: '0.5px' }}>{item.date}</strong>
                            <div style={{
                                background: "rgba(255, 107, 74, 0.15)",
                                border: "1px solid rgba(255, 107, 74, 0.3)",
                                padding: "4px 10px",
                                borderRadius: "8px",
                                color: "var(--primary-mid)",
                                fontSize: "0.75rem",
                                fontWeight: "600",
                                display: 'flex', alignItems: 'center', gap: '6px'
                            }}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                                {item.verse_reference}
                            </div>
                        </div>
                        <p style={{ fontWeight: "700", color: "var(--primary-mid)", margin: "0 0 6px 0", fontSize: "1.15rem", textTransform: "capitalize" }}>{item.emotion}</p>
                        <p style={{ color: "var(--text-muted)", margin: 0, fontSize: '0.95rem', lineHeight: "1.5" }}>{item.summary}</p>
                    </div>
                ))}
                </div>
            )}
          </motion.div>
      </div>

      <AnimatePresence>
        {selectedReflection && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
              padding: '20px'
            }}
            onClick={() => {
              setSelectedReflection(null);
              // Stop any playing audio when closing modal
              if (dashAudioRef.current) {
                dashAudioRef.current.pause();
                dashAudioRef.current = null;
                setDashAudioStatus("idle");
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              style={{
                background: 'var(--surface-color)', padding: '40px',
                borderRadius: '24px', maxWidth: '600px', width: '100%',
                maxHeight: '85vh', overflowY: 'auto', position: 'relative',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                border: '1px solid var(--surface-border)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => {
                  setSelectedReflection(null);
                  if (dashAudioRef.current) {
                    dashAudioRef.current.pause();
                    dashAudioRef.current = null;
                    setDashAudioStatus("idle");
                  }
                }}
                style={{
                  position: 'absolute', top: '24px', right: '24px',
                  background: 'transparent', border: 'none', color: 'var(--text-muted)',
                  cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  borderRadius: '50%', transition: 'background 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>

              <div style={{ marginBottom: '8px' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', letterSpacing: '1px' }}>{selectedReflection.date}</span>
              </div>
              
              <h2 style={{ margin: '0 0 24px 0', fontSize: '1.8rem', color: 'var(--primary-start)', textTransform: 'capitalize' }}>
                {selectedReflection.emotion}
              </h2>

              <div style={{ marginBottom: '24px', background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '16px', border: '1px solid var(--surface-border)' }}>
                <h4 style={{ margin: '0 0 12px 0', color: 'var(--text-muted)', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '1px' }}>What You Shared</h4>
                <p style={{ margin: 0, fontSize: '1.05rem', lineHeight: '1.6', color: 'var(--text-main)', fontStyle: 'italic' }}>
                  "{selectedReflection.transcribed_text || "Topic details not available for this session."}"
                </p>
              </div>

              <div style={{ background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.05), rgba(5, 150, 105, 0.05))', padding: '24px', borderRadius: '16px', border: '1px solid rgba(217, 119, 6, 0.15)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary-mid)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                  <h4 style={{ margin: 0, color: 'var(--primary-mid)', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Guidance Received</h4>
                </div>
                <div className="markdown-content" style={{ margin: 0, fontSize: '1.05rem', lineHeight: '1.6', color: 'var(--text-main)' }}>
                  <ReactMarkdown>{selectedReflection.advice_summary || selectedReflection.summary}</ReactMarkdown>
                </div>
              </div>

              {/* ---------- TTS AUDIO PLAYBACK ---------- */}
              {selectedReflection.has_audio && selectedReflection.audio_url && (
                <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '14px', background: 'rgba(255, 107, 74, 0.06)', padding: '16px 20px', borderRadius: '14px', border: '1px solid rgba(255, 107, 74, 0.15)' }}>
                  <button
                    onClick={() => {
                      if (dashAudioStatus === "playing") {
                        // Stop
                        if (dashAudioRef.current) {
                          dashAudioRef.current.pause();
                          dashAudioRef.current.currentTime = 0;
                          dashAudioRef.current = null;
                        }
                        setDashAudioStatus("idle");
                      } else {
                        // Play
                        setDashAudioStatus("loading");
                        const audio = new Audio(selectedReflection.audio_url);
                        dashAudioRef.current = audio;
                        audio.onplay = () => setDashAudioStatus("playing");
                        audio.onended = () => {
                          setDashAudioStatus("idle");
                          dashAudioRef.current = null;
                        };
                        audio.onerror = () => {
                          setDashAudioStatus("idle");
                          dashAudioRef.current = null;
                        };
                        audio.play().catch(() => setDashAudioStatus("idle"));
                      }
                    }}
                    className={`tts-play-btn ${dashAudioStatus}`}
                    style={{ position: 'relative', top: 'auto', right: 'auto', flexShrink: 0 }}
                    title={dashAudioStatus === "playing" ? "Stop playback" : "Listen to guidance"}
                    type="button"
                  >
                    {dashAudioStatus === "idle" && (
                      <svg viewBox="0 0 24 24">
                        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="currentColor" />
                        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                      </svg>
                    )}
                    {dashAudioStatus === "loading" && <div className="tts-spinner" />}
                    {dashAudioStatus === "playing" && (
                      <div className="tts-wave-bars">
                        <div className="bar" />
                        <div className="bar" />
                        <div className="bar" />
                        <div className="bar" />
                      </div>
                    )}
                  </button>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: '600', color: 'var(--primary-mid)' }}>
                      {dashAudioStatus === "playing" ? "Playing guidance audio..." : "Listen to this guidance"}
                    </p>
                    <p style={{ margin: '2px 0 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Emotional voice narration of your guidance
                    </p>
                  </div>
                </div>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      
      <style>{`
        .history-item:hover {
            transform: translateY(-2px);
            background: rgba(45, 24, 16, 0.04) !important;
            border-color: rgba(255, 107, 74, 0.4) !important;
        }
        /* Custom scrollbar for history */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: rgba(0,0,0,0.05); border-radius: 10px; }
        ::-webkit-scrollbar-thumb { background: rgba(255, 107, 74, 0.4); border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255, 107, 74, 0.6); }
      `}</style>
    </div>
  );
}
