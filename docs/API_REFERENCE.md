# EmoGita API Reference

This document outlines the exposed routes on the EmoGita Flask backend. All authenticated endpoints require a valid Supabase Access Token included within an `Authorization` header (`Bearer <token>`). 

---

## Authentication Endpoints

These endpoints interact minimally with the backend, instead proxying primarily to Supabase's GoTrue instances.

### `POST /register`
Creates a brand new user session.
*   **Body**: 
    ```json
    {
      "email": "user@test.com",
      "password": "Password123!",
      "profession": "Optional String",
      "description": "Optional String describing user"
    }
    ```
*   **Response**: `201 Created` with standard User Object.

### `POST /login`
Exchanges user credentials for long-lasting access and refresh tokens.
*   **Body**: 
    ```json
    {
      "email": "user@test.com",
      "password": "Password123!"
    }
    ```
*   **Response**: `200 OK`
    ```json
    {
      "access_token": "eyJhb...",
      "refresh_token": "jLshT...",
      "user": {"id": "UUID", "email": "user@test.com"}
    }
    ```

---

## Inference Endpoints

These endpoints perform heavy computation. Depending on Hugging Face hardware allocation, inference latency may dynamically range.

### `POST /predict`
Evaluates a `.webm` audio stream using Wav2Vec2 and computes its underlying emotion matrix. 
*   **Content-Type**: `multipart/form-data`
*   **Body Parameter**: `audio_data` (A valid audio file stream).
*   **Response**: `200 OK`
    ```json
    {
      "emotion": "Happiness",
      "probabilities": [0.01, 0.0, 0.05, 0.85, 0.05, 0.03, 0.01]
    }
    ```

### `POST /speech-to-text`
Executes OpenAI's Whisper model on an audio stream to convert spoken word into accurate text blocks.
*   **Content-Type**: `multipart/form-data`
*   **Body Parameter**: `audio_data` (A valid audio file stream).
*   **Response**: `200 OK` 
    ```json
    {
      "text": "I feel really stressed today."
    }
    ```

### `POST /text-emotion`
Processes an arbitrary text payload against our trained BiLSTM model to yield semantic emotional mapping.
*   **Body**:
    ```json
    {
      "text": "I feel really stressed today."
    }
    ```
*   **Response**: `200 OK` (Same payload formatting as `/predict`).

### `POST /fuse-emotion`
Fuses the probabilities of both `/predict` and `/text-emotion` via weighted means to find the absolute dominant truth.
*   **Body**:
    ```json
    {
      "voice": {"probabilities": [...]},
      "text": {"probabilities": [...]}
    }
    ```
*   **Response**: `200 OK`
    ```json
    {
      "final_emotion": "Sadness",
      "fused_probabilities": [...]
    }
    ```

---

## Data Integration & Generation Endpoints

### `POST /store-emotion` (Requires Auth)
Stores an emotional check-in snapshot directly into Supabase and Qdrant.
*   **Body**:
    ```json
    {
      "final_emotion": "Fear",
      "emotion_probabilities": [],
      "transcribedText": "I'm worried about the upcoming presentation.",
      "advice_summary": "Do not focus on the outcome, focus only on your duties right now." 
    }
    ```
*   **Response**: `201 Created`

### `POST /rag-gita` (Requires Auth)
Queries the Qdrant database to retrieve applicable scripture and historical user context.
*   **Body**:
    ```json
    {
      "text": "I'm worried about the upcoming presentation.",
      "emotion": "Fear"
    }
    ```
*   **Response**: `200 OK`
    ```json
    {
      "status": "success",
      "results": [
        {"chapter": 2, "verse": 47, "text": "...", "score": 0.82}
      ],
      "past_context": [
        "Previously felt Fear: I was worried about my exams..."
      ]
    }
    ```

### `POST /rag-gita-explain` (Requires Auth)
Instructs Gemini 2.5 Flash to act as a spiritual conversationalist.
*   **Body**: (Must include the precise output arrays formatted from `/rag-gita`).
    ```json
    {
      "text": "Current problem",
      "emotion": "Current emotion",
      "verses": [],
      "past_context": []
    }
    ```

---

## Analytics Endpoints

These routes feed directly into the frontend Dashboard's visualization components.

### `GET /emotion-analytics` (Requires Auth)
Compute normalized numerical thresholds describing user mental health velocity.
*   **Response**: `200 OK`
    ```json
    {
      "stability_score": 75,
      "trend": "improving",
      "consecutive_negative": 0,
      "total_entries": 12
    }
    ```

### `GET /emotion-trend` (Requires Auth)
Produces time-series charting information by computing a rolling cumulative stability index.
*   **Response**: Array of nodes `[{ "date": "2026-03-30", "score": 82, "index": 12 }]`

### `GET /emotion-history-summary` (Requires Auth)
Lists the 10 most recent reflections, alongside pointers to playable synthesized audio blocks natively mapped to Supabase Storage URLs.
