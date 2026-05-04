# EmoGita — Emotionally Aware Guidance System

<p align="center">
  <img src="Emogita Logo.jpeg" alt="EmoGita Logo" width="200"/>
</p>

<p align="center">
  <strong>A multimodal AI application that detects human emotions through voice and text, then delivers personalized spiritual guidance from the Bhagavad Gita.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.11-blue?logo=python" alt="Python"/>
  <img src="https://img.shields.io/badge/React-19.x-61DAFB?logo=react" alt="React"/>
  <img src="https://img.shields.io/badge/Flask-3.x-000000?logo=flask" alt="Flask"/>
  <img src="https://img.shields.io/badge/PyTorch-2.x-EE4C2C?logo=pytorch" alt="PyTorch"/>
  <img src="https://img.shields.io/badge/Docker-Supported-2496ED?logo=docker" alt="Docker"/>
</p>

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Key Features](#2-key-features)
3. [System Architecture](#3-system-architecture)
4. [Technology Stack](#4-technology-stack)
5. [Software Requirements](#5-software-requirements)
6. [Project Structure](#6-project-structure)
7. [Installation & Setup](#7-installation--setup)
   - [Backend Setup](#71-backend-setup)
   - [Frontend Setup](#72-frontend-setup)
8. [Environment Variables](#8-environment-variables)
9. [Running the Application](#9-running-the-application)
10. [API Reference](#10-api-reference)
11. [ML Models & Datasets](#11-ml-models--datasets)
12. [Database Schema](#12-database-schema)
13. [Deployment Guide](#13-deployment-guide)
14. [Troubleshooting](#14-troubleshooting)
15. [Contributors](#15-contributors)
16. [License](#16-license)

---

## 1. Project Overview

EmoGita is a **multimodal artificial intelligence application** designed to detect user emotions through **voice** and **text** inputs, correlate those emotions with the user's situational context, and deliver empathetic, personalized advice sourced directly from the ancient wisdom of the **Bhagavad Gita**.

### How It Works — The User Journey

1. **Authentication** — The user logs into the React SPA frontend securely via Supabase.
2. **Voice Input** — The user records their current struggle or situation using their microphone.
3. **AI Inference** — The frontend streams audio to the Flask backend, which simultaneously:
   - Transcribes the audio using OpenAI Whisper
   - Predicts emotion from voice (Wav2Vec2) and text (BiLSTM)
   - Fuses both emotion predictions (80% Voice + 20% Text)
4. **RAG Retrieval** — The system fetches the 5 most relevant Bhagavad Gita verses and the user's historical emotional context from Qdrant vector database.
5. **Guidance Generation** — Google Gemini 2.5 Flash generates personalized spiritual advice grounded in the retrieved Gita verses.
6. **Audio Playback** — The advice is synthesized into emotional speech using Edge-TTS and played back.
7. **Analytics Dashboard** — All sessions are logged, powering a mental health analytics dashboard that tracks emotional stability and trends over time.

---

## 2. Key Features

| Feature | Description |
|---|---|
| **Voice Emotion Detection** | Fine-tuned Wav2Vec2 model classifies 7 emotions from audio prosody |
| **Text Emotion Detection** | Custom BiLSTM classifier detects semantic emotion from transcribed text |
| **Multimodal Fusion** | Weighted fusion (80% voice + 20% text) for nuanced emotion understanding |
| **Speech-to-Text** | OpenAI Whisper (Base) for accurate real-time transcription |
| **RAG-Powered Guidance** | Retrieval-Augmented Generation using Bhagavad Gita verses via Qdrant |
| **Generative AI Advice** | Google Gemini 2.5 Flash acts as "Krishna" offering personalized spiritual advice |
| **Emotional TTS** | Edge-TTS with dynamic pitch/rate mapped to detected emotion |
| **Analytics Dashboard** | Stability score (0–100), emotion trends, consecutive negative streak tracking |
| **Session History** | Past reflections with stored audio playback and advice summaries |
| **Secure Authentication** | Supabase JWT-based auth with rate limiting and security headers |

---

## 3. System Architecture

```
┌─────────────────────────────────┐
│      Frontend (React SPA)       │
│         Hosted on Vercel        │
│  ┌───────────┐ ┌─────────────┐  │
│  │ Voice     │ │ Dashboard & │  │
│  │ Recorder  │ │ Analytics   │  │
│  └─────┬─────┘ └──────┬──────┘  │
└────────┼───────────────┼────────┘
         │  REST API     │
         ▼               ▼
┌─────────────────────────────────┐
│   Backend (Flask + PyTorch)     │
│   Hosted on Hugging Face Spaces │
│                                 │
│  ┌──────────┐  ┌─────────────┐  │
│  │ Wav2Vec2 │  │   Whisper   │  │
│  │ (Voice)  │  │   (STT)     │  │
│  └────┬─────┘  └──────┬──────┘  │
│       │               │         │
│  ┌────▼────┐    ┌──────▼──────┐ │
│  │ Voice   │    │   BiLSTM    │ │
│  │ Emotion │    │ Text Emotion│ │
│  └────┬────┘    └──────┬──────┘ │
│       │    ┌───────┐   │        │
│       └────► Fusion◄───┘        │
│            └───┬───┘            │
│                ▼                │
│  ┌─────────────────────────┐    │
│  │    RAG + Gemini 2.5     │    │
│  │  (Gita Verse Retrieval  │    │
│  │  + Advice Generation)   │    │
│  └────────────┬────────────┘    │
│               ▼                 │
│  ┌─────────────────────────┐    │
│  │   Edge-TTS Synthesis    │    │
│  └─────────────────────────┘    │
└─────────────────────────────────┘
         │               │
         ▼               ▼
┌──────────────┐  ┌──────────────┐
│   Supabase   │  │    Qdrant    │
│ (PostgreSQL) │  │ (Vector DB)  │
│ Auth, Data,  │  │ Gita Verses, │
│ TTS Storage  │  │ User Context │
└──────────────┘  └──────────────┘
```

### Data Flow

1. **`/predict`** — Audio → Wav2Vec2 → 7D voice emotion probability tensor
2. **`/speech-to-text`** — Audio → Whisper → transcribed text
3. **`/text-emotion`** — Text → BiLSTM → 7D text emotion probability tensor
4. **`/fuse-emotion`** — `0.8 × Voice + 0.2 × Text` → dominant emotion
5. **`/rag-gita`** — Situation + Emotion → Qdrant (Cosine Similarity) → Top-5 Gita verses
6. **`/rag-gita-explain`** — Retrieved verses → Gemini 2.5 Flash → personalized guidance
7. **`/store-emotion`** — Persist to Supabase + generate Edge-TTS MP3 → stored in `tts-audio` bucket

---

## 4. Technology Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React.js | 19.x | Single Page Application framework |
| React Router DOM | 7.x | Client-side routing |
| Framer Motion | 12.x | UI animations and transitions |
| Recharts | 3.x | Data visualization (emotion analytics charts) |
| Axios | 1.x | HTTP client for API communication |
| React Markdown | 10.x | Rendering AI-generated advice text |
| Supabase JS | 2.x | Frontend auth session management |
| Vercel | — | Frontend hosting platform |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Python | 3.11 | Core runtime language |
| Flask | 3.x | REST API framework |
| Flask-CORS | — | Cross-Origin Resource Sharing |
| Flask-Limiter | — | API rate limiting |
| Flask-Talisman | — | Security headers (CSP, HSTS) |
| PyTorch | 2.x | Deep learning framework |
| Transformers (HuggingFace) | — | Wav2Vec2 voice emotion model |
| OpenAI Whisper | Base | Speech-to-Text transcription |
| NLTK | — | Text tokenization |
| Sentence-Transformers | — | Text embedding (all-MiniLM-L6-v2) |
| Google GenAI | — | Gemini 2.5 Flash LLM |
| Edge-TTS | — | Text-to-Speech synthesis |
| Gunicorn | — | Production WSGI server |
| Docker | — | Containerized deployment |

### Databases & Cloud Services
| Service | Purpose |
|---|---|
| **Supabase (PostgreSQL)** | JWT Authentication, emotion history storage, TTS audio blob storage |
| **Qdrant (Vector Store)** | Bhagavad Gita verse embeddings (`emogita_gita`), user reflections (`user_reflections`) |
| **Hugging Face Spaces** | Backend hosting (Docker, 16GB RAM free tier) |
| **Vercel** | Frontend hosting (React SPA) |

---

## 5. Software Requirements

### System Prerequisites

| Software | Required Version | Download Link |
|---|---|---|
| **Python** | 3.11 or higher | [python.org/downloads](https://www.python.org/downloads/) |
| **Node.js** | 18.x or higher (LTS recommended) | [nodejs.org](https://nodejs.org/) |
| **npm** | 9.x or higher (comes with Node.js) | Included with Node.js |
| **FFmpeg** | Latest stable | [ffmpeg.org/download](https://ffmpeg.org/download.html) |
| **Git** | Latest stable | [git-scm.com](https://git-scm.com/) |
| **Git LFS** | Latest stable | [git-lfs.com](https://git-lfs.com/) |
| **Docker** (for deployment) | Latest stable | [docker.com](https://www.docker.com/) |

### Hardware Requirements (for local development)

| Component | Minimum | Recommended |
|---|---|---|
| **RAM** | 8 GB | 16 GB |
| **Storage** | 2 GB free (for models) | 5 GB free |
| **CPU** | 4 cores | 8 cores |
| **GPU** | Not required (CPU inference supported) | NVIDIA CUDA-compatible GPU |

### Cloud Service Accounts Required

| Service | Purpose | Sign Up |
|---|---|---|
| **Supabase** | Database, Auth, Storage | [supabase.com](https://supabase.com/) |
| **Qdrant Cloud** | Vector database | [qdrant.tech](https://qdrant.tech/) |
| **Google AI Studio** | Gemini API key | [aistudio.google.com](https://aistudio.google.com/) |
| **Vercel** (for frontend deployment) | Frontend hosting | [vercel.com](https://vercel.com/) |
| **Hugging Face** (for backend deployment) | Backend hosting | [huggingface.co](https://huggingface.co/) |

### Python Dependencies (Backend)

```
flask
flask-cors
flask-limiter
flask-talisman
redis
transformers
sentence-transformers
qdrant-client==1.7.3
openai-whisper
pydub
librosa
nltk
python-dotenv
google-genai
numpy
supabase
scikit-learn
gunicorn
edge-tts
mistralai
```

### Node.js Dependencies (Frontend)

```
@supabase/supabase-js ^2.90.1
axios ^1.13.2
framer-motion ^12.34.0
react ^19.2.3
react-dom ^19.2.3
react-markdown ^10.1.0
react-router-dom ^7.12.0
react-scripts 5.0.1
recharts ^3.7.0
cross-env ^10.1.0 (dev)
```

---

## 6. Project Structure

```
EmoGita-Prod/
├── Backend/                          # Flask API + ML Models
│   ├── app.py                        # Main Flask application (all routes)
│   ├── requirements.txt              # Python dependencies
│   ├── Dockerfile                    # Docker config for Hugging Face Spaces
│   ├── .env.example                  # Environment variable template
│   ├── emotion_model.pth             # Fine-tuned Wav2Vec2 voice emotion model (~378 MB)
│   ├── lstm_text_emotion.pth         # BiLSTM text emotion model (~17 MB)
│   ├── Bhagwad_Gita.csv              # Gita dataset (for Qdrant ingestion)
│   ├── Bhagwad_Gita.xlsx             # Gita dataset (Excel format)
│   ├── setup_qdrant_gita.py          # Script to ingest Gita verses into Qdrant
│   ├── auto_tag_emotions.py          # Utility to auto-tag emotions in dataset
│   ├── test_api.py                   # API test script
│   ├── test_rag.py                   # RAG test script
│   └── sample.py                     # Sample utility script
│
├── frontend/                         # React SPA
│   ├── package.json                  # Node.js dependencies and scripts
│   ├── vercel.json                   # Vercel deployment config
│   ├── .env.example                  # Frontend environment template
│   ├── public/                       # Static assets
│   │   ├── index.html                # HTML entry point
│   │   ├── favicon.ico               # App favicon
│   │   ├── images/                   # Landing page images
│   │   └── ...                       # Manifest, logos
│   └── src/                          # React source code
│       ├── App.js                    # Main app with routing
│       ├── index.js                  # React DOM entry point
│       ├── index.css                 # Global styles
│       ├── pages/                    # Application pages
│       │   ├── Landing.jsx           # Landing / home page
│       │   ├── Login.jsx             # Login page
│       │   ├── Register.jsx          # Registration page
│       │   ├── ProfileOnboarding.jsx # User profile setup
│       │   ├── Dashboard.jsx         # Main dashboard (analytics + history)
│       │   ├── VoiceInput.jsx        # Voice recording page
│       │   ├── VoiceEmotionPage.jsx  # Voice emotion results
│       │   ├── TextEmotion.jsx       # Text emotion analysis
│       │   ├── Processing.jsx        # Loading/processing screen
│       │   ├── EmotionResult.jsx     # Fused emotion results
│       │   ├── Guidance.jsx          # AI guidance display + TTS playback
│       │   └── NotFound.jsx          # 404 page
│       ├── components/               # Reusable UI components
│       │   ├── Navbar.jsx            # Navigation bar
│       │   ├── VoiceRecorder.jsx     # Audio recording component
│       │   ├── AudioPlayer.jsx       # TTS audio playback component
│       │   ├── EmotionCard.jsx       # Emotion display card
│       │   ├── EmotionDisplay.jsx    # Emotion visualization
│       │   ├── Loader.jsx            # Loading spinner
│       │   └── PrimaryButton.jsx     # Styled button component
│       ├── api/                      # API integration
│       │   └── ragApi.js             # RAG API calls
│       ├── services/                 # Service layer
│       │   └── api.js                # Axios API client
│       ├── context/                  # React context providers
│       ├── utils/                    # Utility functions
│       │   └── requireProfile.js     # Profile guard utility
│       └── styles/                   # CSS stylesheets
│           └── app.css               # Main application styles
│
├── docs/                             # Documentation
│   ├── ARCHITECTURE.md               # System architecture details
│   └── API_REFERENCE.md              # API endpoint reference
│
├── ML model for emotion detection.ipynb    # Voice model training notebook
├── Text_based_Emotion_detection_model.ipynb # Text model training notebook
├── DEPLOYMENT.md                     # Deployment guide
├── README.md                         # This file
├── Emogita Logo.jpeg                 # Project logo
├── .gitignore                        # Git ignore rules
└── .gitattributes                    # Git LFS configuration
```

---

## 7. Installation & Setup

### 7.1 Backend Setup

#### Step 1: Clone the Repository

```bash
git clone https://github.com/Pavan20045/EmoGita.git
cd EmoGita
```

#### Step 2: Pull Git LFS Files

The ML model files (`.pth`) are stored using Git LFS. Pull them after cloning:

```bash
git lfs install
git lfs pull
```

> **Note:** This will download `emotion_model.pth` (~378 MB) and `lstm_text_emotion.pth` (~17 MB).

#### Step 3: Create Python Virtual Environment

```bash
cd Backend
python -m venv venv
```

Activate the virtual environment:

- **Windows (PowerShell):**
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
- **Windows (CMD):**
  ```cmd
  venv\Scripts\activate.bat
  ```
- **macOS/Linux:**
  ```bash
  source venv/bin/activate
  ```

#### Step 4: Install Python Dependencies

```bash
pip install -r requirements.txt
```

#### Step 5: Install FFmpeg

FFmpeg is **required** for audio processing (Whisper and Pydub).

- **Windows:** Download from [ffmpeg.org](https://ffmpeg.org/download.html) and add to system PATH
- **macOS:** `brew install ffmpeg`
- **Linux:** `sudo apt-get install ffmpeg`

Verify installation:
```bash
ffmpeg -version
```

#### Step 6: Download NLTK Data

```bash
python -c "import nltk; nltk.download('punkt'); nltk.download('punkt_tab')"
```

#### Step 7: Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your credentials (see [Section 8](#8-environment-variables) for details).

#### Step 8: Initialize Qdrant Gita Collection

Run this **once** to ingest Bhagavad Gita verses into your Qdrant vector database:

```bash
python setup_qdrant_gita.py
```

---

### 7.2 Frontend Setup

#### Step 1: Navigate to Frontend Directory

```bash
cd frontend
```

#### Step 2: Install Node.js Dependencies

```bash
npm install
```

#### Step 3: Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your values (see [Section 8](#8-environment-variables)).

---

## 8. Environment Variables

### Backend (`Backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API key from [AI Studio](https://aistudio.google.com/) | `AIzaSy...` |
| `SUPABASE_URL` | Your Supabase project URL | `https://xyz.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (found in Project Settings → API) | `eyJhbG...` |
| `Cluster_End_point` | Qdrant Cloud cluster URL | `https://xyz.aws.cloud.qdrant.io:6333` |
| `Api_Key` | Qdrant Cloud API key | `abc123...` |
| `MISTRAL_API_KEY` | *(Optional)* Mistral AI API key for TTS | `mist...` |
| `FRONTEND_URL` | *(Optional)* Restrict CORS to your Vercel domain | `https://emogita.vercel.app` |
| `REDIS_URL` | *(Optional)* Redis URL for distributed rate limiting | `redis://...` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|---|---|---|
| `REACT_APP_SUPABASE_URL` | Supabase project URL | `https://xyz.supabase.co` |
| `REACT_APP_SUPABASE_ANON_KEY` | Supabase anonymous/public key | `eyJhbG...` |
| `REACT_APP_API_BASE` | Backend API URL (**no trailing slash**) | `http://localhost:5000` |

---

## 9. Running the Application

### Start the Backend Server

From the `Backend/` directory with the virtual environment activated:

```bash
# Development mode
python app.py

# Production mode (recommended)
gunicorn -w 1 -b 0.0.0.0:5000 --timeout 120 --threads 4 app:app
```

The backend API will be available at `http://localhost:5000`.

### Start the Frontend Development Server

From the `frontend/` directory:

```bash
npm start
```

The React app will be available at `http://localhost:3000`.

### Build for Production (Frontend)

```bash
npm run build
```

The production build will be generated in `frontend/build/`.

### Using Docker (Backend)

```bash
cd Backend
docker build -t emogita-backend .
docker run -p 7860:7860 --env-file .env emogita-backend
```

---

## 10. API Reference

All endpoints are served from the Flask backend. Authentication is handled via JWT Bearer tokens from Supabase.

### Authentication Endpoints

| Method | Endpoint | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `POST` | `/register` | No | 5/min | Register a new user account |
| `POST` | `/login` | No | 5/min | Login and receive JWT tokens |

### ML Inference Endpoints

| Method | Endpoint | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `POST` | `/predict` | No | 20/min | Voice emotion prediction (sends `.webm` audio) |
| `POST` | `/speech-to-text` | No | 20/min | Transcribe audio to text (Whisper) |
| `POST` | `/text-emotion` | No | 30/min | Text-based emotion classification (BiLSTM) |
| `POST` | `/fuse-emotion` | No | — | Fuse voice + text emotion probabilities |

### RAG & Guidance Endpoints

| Method | Endpoint | Auth | Rate Limit | Description |
|---|---|---|---|---|
| `POST` | `/rag-gita` | Yes | 20/min | Search Bhagavad Gita verses via vector similarity |
| `POST` | `/rag-gita-explain` | Yes | — | Generate personalized advice using Gemini 2.5 Flash |

### Data & Analytics Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/store-emotion` | Yes | Store emotion data, generate TTS audio |
| `GET` | `/emotion-history` | Yes | Retrieve past emotion records (limit=30 default) |
| `GET` | `/emotion-analytics` | Yes | Get stability score, trend, and streak data |
| `GET` | `/emotion-trend` | Yes | Get time-series stability trend data |
| `GET` | `/emotion-history-summary` | Yes | Get recent sessions with audio URLs |

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Returns API status |

---

## 11. ML Models & Datasets

### Voice Emotion Model — `emotion_model.pth`

- **Architecture:** Fine-tuned `facebook/wav2vec2-base` (Wav2Vec2ForSequenceClassification)
- **Input:** 16kHz mono WAV audio
- **Output:** 7-class probability vector
- **Classes:** Angry, Disgust, Fear, Happiness, Neutral, Confidence, Sadness
- **Size:** ~378 MB
- **Training Notebook:** `ML model for emotion detection.ipynb`

### Text Emotion Model — `lstm_text_emotion.pth`

- **Architecture:** Custom Bidirectional LSTM (BiLSTM) with embedding layer
- **Input:** Tokenized text (NLTK word_tokenize), max length 100
- **Output:** 7-class probability vector
- **Classes:** Angry, Disgust, Fear, Happiness, Neutral, Confidence, Sadness
- **Embedding Dim:** 128 | **Hidden Dim:** 128
- **Size:** ~17 MB
- **Training Notebook:** `Text_based_Emotion_detection_model.ipynb`

### Embedding Model (RAG)

- **Model:** `sentence-transformers/all-MiniLM-L6-v2`
- **Embedding Dimensions:** 384
- **Purpose:** Encodes user queries and Gita verses for vector similarity search

### Emotion Fusion Weights

| Source | Weight |
|---|---|
| Voice (Wav2Vec2) | **0.8** (80%) |
| Text (BiLSTM) | **0.2** (20%) |

> **Rationale:** Voice carries immediate emotional prosody (tears, anger, trembling) that text alone cannot capture, while text adds contextual awareness (sarcasm vs. genuine fear).

---

## 12. Database Schema

### Supabase (PostgreSQL)

#### `user_profiles`
| Column | Type | Description |
|---|---|---|
| `user_id` | UUID (FK → auth.users) | Primary identifier |
| `email` | TEXT | User email |
| `profession_category` | TEXT | User profession |
| `work_description` | TEXT | User context description |

#### `emotion_history`
| Column | Type | Description |
|---|---|---|
| `id` | UUID | Primary key |
| `user_id` | UUID (FK) | User identifier |
| `final_emotion` | TEXT | Dominant fused emotion |
| `emotion_probabilities` | JSONB | Raw 7D probability array |
| `transcribed_text` | TEXT | Whisper transcription |
| `advice_summary` | TEXT | Gemini-generated advice |
| `created_at` | TIMESTAMPTZ | Session timestamp |

#### Storage Bucket: `tts-audio`
- Stores `.mp3` files organized as `/{user_id}/{record_id}.mp3`
- Public read access enabled

### Qdrant (Vector Database)

#### `emogita_gita` Collection
- **Vectors:** 384-dimensional (Cosine distance)
- **Payload:** Chapter, Verse number, Sanskrit text, English translation, emotion tags

#### `user_reflections` Collection
- **Vectors:** 384-dimensional (Cosine distance)
- **Payload:** `user_id`, `text`, `emotion`, `created_at`
- **Filtering:** Uses `FieldCondition(key="user_id")` to partition by user

---

## 13. Deployment Guide

### Backend → Hugging Face Spaces (Docker)

1. Create a new **Docker** Space on [Hugging Face Spaces](https://huggingface.co/spaces)
2. Choose **Free (2 vCPU, 16GB RAM)** hardware
3. Upload the Backend files including `.pth` model files (via Git LFS)
4. Configure **Secrets** in Space Settings with all backend environment variables
5. The Space will auto-build the Docker image and start the application on port **7860**

### Frontend → Vercel

1. Import your GitHub repository into [Vercel](https://vercel.com/)
2. Set **Root Directory** to `frontend`
3. Set **Framework Preset** to `Create React App`
4. Configure environment variables:
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_ANON_KEY`
   - `REACT_APP_API_BASE` → Your Hugging Face Space URL (e.g., `https://username-emogita-backend.hf.space`)
5. Click **Deploy**

> For detailed deployment steps, see [DEPLOYMENT.md](DEPLOYMENT.md).

---

## 14. Troubleshooting

| Issue | Solution |
|---|---|
| **`ModuleNotFoundError`** | Ensure virtual environment is activated and all dependencies are installed: `pip install -r requirements.txt` |
| **FFmpeg not found** | Install FFmpeg and ensure it is in your system PATH. Verify: `ffmpeg -version` |
| **Model files not downloaded** | Run `git lfs pull` to download the `.pth` model files |
| **CORS errors on frontend** | Check `REACT_APP_API_BASE` matches your backend URL exactly (no trailing slash) |
| **500 errors from backend** | Check backend logs. Common cause: missing environment variables in `.env` |
| **Rate limit exceeded** | Default limits: 200/day, 50/hour. Wait or configure Redis for distributed rate limiting |
| **Qdrant connection error** | Verify `Cluster_End_point` and `Api_Key` in `.env`. Ensure Qdrant Cloud cluster is running |
| **NLTK punkt error** | Run: `python -c "import nltk; nltk.download('punkt'); nltk.download('punkt_tab')"` |
| **HF Space crashes** | Check Logs tab. Ensure Docker build completes. Large model files need Git LFS |
| **Audio recording not working** | Ensure browser has microphone permissions. Use HTTPS in production |

---

## 15. Contributors

| Name | Role |
|---|---|
| **Pavan** | Full-Stack Developer, ML Engineer |

---

## 16. License

This project is developed as a **Major Project** for academic purposes.

---

<p align="center">
  <em>Built with ❤️ using React, Flask, PyTorch, and the wisdom of the Bhagavad Gita</em>
</p>
