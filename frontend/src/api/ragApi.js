import { supabase } from "../supabase";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:5000";

export async function fetchGitaVerses(text, emotion) {
  const { data } = await supabase.auth.getSession();

  if (!data.session) {
    throw new Error("User not authenticated");
  }

  const response = await fetch(`${API_BASE}/rag-gita`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${data.session.access_token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      text,
      emotion
    })
  });

  if (!response.ok) {
    throw new Error("RAG request failed");
  }

  return response.json();
}
