import requests

# We need a valid token to test the analytics endpoints
# But if it fails even before auth or during auth with an internal server error, we'll see it
API_BASE = "http://localhost:5000"
headers = {"Authorization": "Bearer fake_token_to_check_auth"}

urls = [
    f"{API_BASE}/emotion-analytics",
    f"{API_BASE}/emotion-trend",
    f"{API_BASE}/emotion-history-summary"
]

for url in urls:
    try:
        r = requests.get(url, headers=headers)
        print(f"[{url}] HTTP {r.status_code}")
        print(r.text[:500])
    except Exception as e:
        print(f"Failed to fetch {url}: {e}")
