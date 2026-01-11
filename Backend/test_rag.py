import requests

url = "http://127.0.0.1:5000/rag-gita"
payload = {"text": "What is the nature of the soul?"}

response = requests.post(url, json=payload)
print(response.json())