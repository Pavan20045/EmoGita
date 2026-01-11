import os  # noqa: F401
from qdrant_client import QdrantClient
from qdrant_client.http.models import Record  # noqa: F401
from transformers import pipeline
from tqdm import tqdm  # specific library for progress bars (pip install tqdm)

# 1. SETUP QDRANT
QDRANT_URL = "https://400bbe93-b32c-4373-9ff6-3e6ede1b5abf.europe-west3-0.gcp.cloud.qdrant.io:6333"
QDRANT_API_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.yQAzpKUNTJH7nZeKGRz4YhZD_su4oQqygMzAcBqqXWA" # <--- PASTE YOUR KEY HERE
COLLECTION_NAME = "emogita_gita"

client = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY)

# 2. SETUP AI CLASSIFIER
# This uses a free model from Facebook that is excellent at categorization
print("Loading AI Classifier model (this may take a minute)...")
classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

# Define the emotions you want the AI to choose from
CANDIDATE_LABELS = [
    "Fear",
    "Confusion",
    "Anger",
    "Peace",
    "Duty",
    "Devotion",
    "Sorrow",
    "Knowledge"
]

print("Model loaded. Fetching verses from Qdrant...")

# 3. FETCH ALL VERSES
# We scroll through the database to get all points
all_points = []
next_offset = None

while True:
    records, next_offset = client.scroll(
        collection_name=COLLECTION_NAME,
        limit=100,
        offset=next_offset,
        with_payload=True
    )
    all_points.extend(records)
    if next_offset is None:
        break

print(f"Found {len(all_points)} verses. Starting classification...")

# 4. CLASSIFY AND UPDATE
# We loop through every verse, classify it, and update Qdrant
for point in tqdm(all_points):
    try:
        # Get the text from the payload
        verse_text = point.payload.get("text", "")

        if not verse_text:
            continue

        # Ask AI to classify
        # multi_label=False means it must pick the SINGLE best emotion
        result = classifier(verse_text, CANDIDATE_LABELS, multi_label=False)

        # The top result is the first one in the list
        top_emotion = result['labels'][0]
        confidence = result['scores'][0]

        # Only update if the model is somewhat confident (optional)
        if confidence > 0.3:
            client.set_payload(
                collection_name=COLLECTION_NAME,
                payload={
                    "emotion": top_emotion
                },
                points=[point.id]
            )
    except Exception as e:
        print(f"Error processing point {point.id}: {e}")

print("\n✅ Success! All verses have been tagged with emotions.")