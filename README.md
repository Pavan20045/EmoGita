EmoGita – Local Setup Guide

This project is a full-stack AI system that:

Detects emotion from voice

Converts speech → text

Detects text emotion

Fuses emotions

Uses RAG with Qdrant to retrieve relevant Bhagavad Gita verses

Generates personalized guidance using an LLM (Gemini)

1. Prerequisites

Ensure the following are installed:

System

Python 3.10.x (recommended)

Node.js 18+

Git

FFmpeg (required for audio processing)

Verify:

python --version
node --version
ffmpeg -version

2. Clone the Repository
git clone <YOUR_REPO_URL>
cd ReactAppEmogita


Switch to the correct branch:

git checkout basicfunctionality

3. Backend Setup (Flask + AI Models)
3.1 Create Virtual Environment
cd backend
python -m venv venv


Activate:

Windows

venv\Scripts\activate


Linux / macOS

source venv/bin/activate

3.2 Install Dependencies
pip install -r requirements.txt


If requirements.txt is missing, install manually:

pip install flask flask-cors torch torchvision torchaudio transformers \
sentence-transformers qdrant-client==1.7.3 openai-whisper pydub librosa nltk

3.3 Download NLTK Data

Run once:

python -c "import nltk; nltk.download('punkt')"

4. Environment Variables

Create a .env file inside backend/:

QDRANT_URL=https://<your-qdrant-cluster>.cloud.qdrant.io
QDRANT_API_KEY=your_qdrant_api_key

GEMINI_API_KEY=your_gemini_api_key


⚠️ Never commit .env to Git

5. Qdrant Setup (Vector Database)
5.1 Ensure Bhagavad Gita Data Exists

File required:

backend/Bhagwad_Gita.xlsx


Columns expected:

ID, Chapter, Verse, Shloka, Transliteration, HinMeaning, EngMeaning, WordMeaning

5.2 Populate Qdrant Vector DB
python setup_qdrant_gita.py


This will:

Create the collection

Embed verses

Upload them in safe batches

Expected output:

Prepared XXX vectors.
Batch 1 uploaded
Batch 2 uploaded
...

6. Run Backend Server
python app.py


Backend will run at:

http://127.0.0.1:5000


Key APIs:

/predict → Voice emotion

/speech-to-text

/text-emotion

/fuse-emotion

/rag-gita

/rag-gita-verse-explain

7. Frontend Setup (React)

Open a new terminal:

cd frontend
npm install


Create .env inside frontend/:

REACT_APP_BACKEND_URL=http://127.0.0.1:5000


Run frontend:

npm start


Frontend runs at:

http://localhost:3000

8. Application Flow (What Happens)

User records or uploads voice

Backend:

Detects voice emotion

Converts speech → text

Detects text emotion

Fuses emotions

Text + emotion sent to Qdrant

Relevant Bhagavad Gita verses retrieved

LLM (Gemini) generates:

Personalized explanation

Verse relevance reasoning

Results displayed in UI

9. Common Issues & Fixes
FFmpeg not found
ffmpeg -version


If missing → install and add to PATH.

Qdrant timeout

Reduce batch size in setup_qdrant_gita.py

Ensure stable internet

NLTK error
python -c "import nltk; nltk.download('punkt')"

✔ Backend: Complete
✔ RAG with Qdrant: Working
✔ Emotion fusion: Working
✔ Personalized Gita guidance: Working
✔ Frontend integration: Working
