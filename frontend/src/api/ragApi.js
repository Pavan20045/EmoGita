import axios from "axios";

const BACKEND_URL = "http://127.0.0.1:5000";

export async function fetchGitaVerses(text) {
  const response = await axios.post(`${BACKEND_URL}/rag-gita`, {
    text: text
  });
  return response.data;
}
