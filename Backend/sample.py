from qdrant_client import QdrantClient
import qdrant_client

print(hasattr(QdrantClient, "search"))
print(hasattr(QdrantClient, "search_points"))
print(qdrant_client.__version__)
