import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

const API_BASE = "http://localhost:5000"; // adjust if needed

export default function Dashboard({ session }) {
  const [analytics, setAnalytics] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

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

        const analyticsData = await analyticsRes.json();
        const trendData = await trendRes.json();
        const historyData = await historyRes.json();

        setAnalytics(analyticsData);
        setTrendData(trendData);
        setHistory(historyData);
      } catch (err) {
        console.error(err);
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

  if (!analytics) return null;

  const stabilityColor =
    analytics.stability_score >= 80
      ? "#4ADE80"
      : analytics.stability_score >= 60
      ? "#60A5FA"
      : analytics.stability_score >= 40
      ? "#FACC15"
      : "#F87171";

  const circumference = 2 * Math.PI * 70;
  const offset =
    circumference -
    (analytics.stability_score / 100) * circumference;

  return (
    <div style={styles.page}>
      {/* HERO SECTION */}
      <motion.div
        style={styles.hero}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 style={styles.heading}>
            Welcome back, {session.user.email}
          </h1>
          <p style={styles.subtext}>
            Emotional clarity through reflection
          </p>
        </div>

        {/* Radial Stability */}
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
            <h2>{analytics.stability_score}</h2>
            <span>Stability</span>
          </div>
        </div>
      </motion.div>

      {/* TREND GRAPH */}
      <motion.div
        style={styles.card}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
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

      {/* DISCOMFORT ALERT */}
      {analytics.consecutive_negative >= 3 && (
        <motion.div
          style={styles.alert}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          You’ve experienced recurring negative emotions recently.
        </motion.div>
      )}

      {/* REFLECTION TIMELINE */}
      <motion.div
        style={styles.card}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <h2 style={styles.sectionTitle}>Past Reflections</h2>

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

      {/* GROWTH STATS */}
      <motion.div
        style={styles.statsGrid}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <StatCard label="Total Reflections" value={analytics.total_entries} />
        <StatCard
          label="Trend"
          value={analytics.trend.toUpperCase()}
        />
        <StatCard
          label="Consecutive Negative"
          value={analytics.consecutive_negative}
        />
        <StatCard
          label="Avg Stability"
          value={analytics.stability_score}
        />
      </motion.div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div style={styles.statCard}>
      <h3>{value}</h3>
      <p>{label}</p>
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
  },
  heading: {
    fontSize: "28px",
    marginBottom: "10px",
  },
  subtext: {
    color: "#aaa",
  },
  radialWrapper: {
    position: "relative",
  },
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
    backdropFilter: "blur(20px)",
  },
  sectionTitle: {
    marginBottom: "20px",
    fontSize: "20px",
  },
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
  timelineEmotion: {
    fontWeight: "bold",
    marginTop: "5px",
  },
  timelineSummary: {
    color: "#ccc",
    marginTop: "5px",
  },
  verseBadge: {
    background: "#8B5CF6",
    padding: "8px 15px",
    borderRadius: "12px",
    height: "fit-content",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
  },
  statCard: {
    background: "rgba(255,255,255,0.05)",
    padding: "20px",
    borderRadius: "20px",
    textAlign: "center",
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
