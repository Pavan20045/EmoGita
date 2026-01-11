import os
import pandas as pd
from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient
from qdrant_client.models import PointStruct, VectorParams, Distance

# --------------------------------------------------
# ENV VARIABLES
# --------------------------------------------------

QDRANT_URL = os.environ["QDRANT_URL"]
QDRANT_API_KEY = os.environ["QDRANT_API_KEY"]

# --------------------------------------------------
# CONNECT TO QDRANT CLOUD
# --------------------------------------------------

client = QdrantClient(
    url=QDRANT_URL,
    api_key=QDRANT_API_KEY,
    timeout=60
)

COLLECTION_NAME = "emogita_gita"

# --------------------------------------------------
# EMBEDDING MODEL
# --------------------------------------------------

embedder = SentenceTransformer("all-MiniLM-L6-v2")
VECTOR_SIZE = 384

# --------------------------------------------------
# CREATE COLLECTION
# --------------------------------------------------

if not client.collection_exists(COLLECTION_NAME):
    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=VectorParams(
            size=VECTOR_SIZE,
            distance=Distance.COSINE
        )
    )
    print(f"Collection '{COLLECTION_NAME}' created.")
else:
    print(f"Collection '{COLLECTION_NAME}' already exists.")

# --------------------------------------------------
# LOAD XLSX
# --------------------------------------------------

df = pd.read_excel("Bhagwad_Gita.xlsx")

# --------------------------------------------------
# BUILD POINTS (VALID QDRANT IDS)
# --------------------------------------------------

points = []
point_id = 0  # MUST be int

for _, row in df.iterrows():
    try:
        chapter = int(row["Chapter"])
        verse = int(row["Verse"])
        eng_text = str(row["EngMeaning"]).strip()

        if not eng_text or eng_text.lower() == "nan":
            continue

        text = f"Chapter {chapter}, Verse {verse}:\n{eng_text}"
        vector = embedder.encode(text).tolist()

        points.append(
            PointStruct(
                id=point_id,   # ✅ valid integer ID
                vector=vector,
                payload={
                    "chapter": chapter,
                    "verse": verse,
                    "emotion": "Neutral",
                    "text": text
                }
            )
        )

        point_id += 1

    except Exception:
        continue

print(f"Prepared {len(points)} vectors.")

# --------------------------------------------------
# BATCH UPSERT (CLOUD SAFE)
# --------------------------------------------------

def batch_upsert(client, collection_name, points, batch_size=64):
    for i in range(0, len(points), batch_size):
        batch = points[i:i + batch_size]
        client.upsert(
            collection_name=collection_name,
            points=batch
        )
        print(f"Upserted batch {i // batch_size + 1}")

batch_upsert(
    client=client,
    collection_name=COLLECTION_NAME,
    points=points,
    batch_size=64
)

print(f"Inserted {len(points)} Bhagavad Gita verses into Qdrant.")
