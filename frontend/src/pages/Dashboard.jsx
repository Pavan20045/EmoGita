import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

const API_BASE = "http://localhost:5000";

export default function Dashboard({ session }) {
  const [analytics, setAnalytics] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
        const trendData = trendRes.ok ? await trendRes.json() : [];
        const historyData = historyRes.ok ? await historyRes.json() : [];

        setAnalytics(analyticsData);
        setTrendData(trendData);
        setHistory(historyData);
      } catch (err) {
        console.error(err);
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [token]);

  if (loading) {
    return (
      <div style={styles.centered}>
        <div style={styles.loader}></div>
      </div>
    );
  }

  if (error) {
    return <div style={styles.centered}>{error}</div>;
  }

  if (!analytics) return null;

  const stability = analytics.stability_score || 0;

  const stabilityColor =
    stability >= 80
      ? "#4ADE80"
      : stability >= 60
      ? "#60A5FA"
      : stability >= 40
      ? "#FACC15"
      : "#F87171";

  const circumference = 2 * Math.PI * 70;
  const offset = circumference - (stability / 100) * circumference;

  return (
    <div style={styles.page}>
      {/* HERO SECTION */}
      <motion.div
        style={styles.hero}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div style={styles.heroLeft}>
          <h1 style={styles.heading}>
            Welcome back, {session.user.email}
          </h1>
          <p style={styles.subtext}>
            Emotional clarity through reflection
          </p>

          <motion.button
            style={styles.ctaButton}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/voice")}
          >
            🎙 Start New Reflection
          </motion.button>
        </div>

        <div style={styles.radialWrapper}>
          <svg width="180" height="180">
            <circle
              cx="90"
              cy="90"
              r="70"
              stroke="#2e2e4d"
              strokeWidth="15"
              fill="none"
            />
            <circle
              cx="90"
              cy="90"
              r="70"
              stroke={stabilityColor}
              strokeWidth="15"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform="rotate(-90 90 90)"
            />
          </svg>
          <div style={styles.radialText}>
            <h2>{stability}</h2>
            <span>Stability</span>
          </div>
        </div>
      </motion.div>

      {/* TREND GRAPH */}
      <motion.div style={styles.card}>
        <h2 style={styles.sectionTitle}>Emotional Trend</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={trendData}>
            <defs>
              <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" stroke="#aaa" />
            <YAxis stroke="#aaa" />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#8B5CF6"
              fillOpacity={1}
              fill="url(#colorTrend)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* NEGATIVE ALERT */}
      {analytics.consecutive_negative >= 3 && (
        <motion.div style={styles.alert}>
          You’ve experienced recurring negative emotions recently.
        </motion.div>
      )}

      {/* HISTORY */}
      <motion.div style={styles.card}>
        <h2 style={styles.sectionTitle}>Past Reflections</h2>
        {history.length === 0 && (
          <p style={{ color: "#aaa" }}>No reflections yet.</p>
        )}
        {history.map((item, index) => (
          <div key={index} style={styles.timelineItem}>
            <div>
              <strong>{item.date}</strong>
              <p style={styles.timelineEmotion}>{item.emotion}</p>
              <p style={styles.timelineSummary}>{item.summary}</p>
            </div>
            <div style={styles.verseBadge}>{item.verse_reference}</div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "40px",
    background: "linear-gradient(135deg, #0f0f1f, #1b1b3a)",
    color: "#fff",
    fontFamily: "Inter, sans-serif",
  },
  hero: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "40px",
    background: "rgba(255,255,255,0.05)",
    padding: "30px",
    borderRadius: "20px",
    backdropFilter: "blur(20px)",
    flexWrap: "wrap",
    gap: "20px"
  },
  heroLeft: {
    display: "flex",
    flexDirection: "column"
  },
  heading: { fontSize: "28px", marginBottom: "10px" },
  subtext: { color: "#aaa" },
  ctaButton: {
    marginTop: "20px",
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: "600",
    borderRadius: "12px",
    border: "none",
    cursor: "pointer",
    background: "linear-gradient(135deg, #8B5CF6, #6366F1)",
    color: "#fff",
    boxShadow: "0 8px 20px rgba(139,92,246,0.3)"
  },
  radialWrapper: { position: "relative" },
  radialText: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    textAlign: "center",
  },
  card: {
    background: "rgba(255,255,255,0.05)",
    padding: "30px",
    borderRadius: "20px",
    marginBottom: "30px",
  },
  sectionTitle: { marginBottom: "20px", fontSize: "20px" },
  alert: {
    background: "#7f1d1d",
    padding: "20px",
    borderRadius: "15px",
    marginBottom: "30px",
  },
  timelineItem: {
    display: "flex",
    justifyContent: "space-between",
    padding: "15px",
    borderBottom: "1px solid rgba(255,255,255,0.1)",
  },
  timelineEmotion: { fontWeight: "bold", marginTop: "5px" },
  timelineSummary: { color: "#ccc", marginTop: "5px" },
  verseBadge: {
    background: "#8B5CF6",
    padding: "8px 15px",
    borderRadius: "12px",
  },
  centered: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
  },
  loader: {
    width: "40px",
    height: "40px",
    border: "4px solid #8B5CF6",
    borderTop: "4px solid transparent",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
};
