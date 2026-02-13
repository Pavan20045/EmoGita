import { supabase } from "../supabase";

export async function fetchGitaVerses(text, emotion) {
  const { data } = await supabase.auth.getSession();

  if (!data.session) {
    throw new Error("User not authenticated");
  }

  const response = await fetch("http://127.0.0.1:5000/rag-gita", {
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
