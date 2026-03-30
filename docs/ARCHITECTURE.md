# EmoGita System Architecture

This document provides a comprehensive overview of how EmoGita is designed, deployed, and how data continuously flows between user interfaces, APIs, AI models, and vector stores.

## 1. High-Level Topology

EmoGita adopts a decoupled architecture with two primary layers:
1.  **Frontend (UI)**: Built with React, providing access to a secure SPA hosted on Vercel. 
2.  **Backend (API & Inference)**: A Flask server hosted on Hugging Face Spaces orchestrating multi-modal ML operations, relational database mutations, and RAG execution.

The underlying infrastructure includes two core cloud providers:
*   **Supabase (PostgreSQL)**: Dedicated to user authentication, relational data persistence for emotional analytics, and object storage for synthesized speech files.
*   **Qdrant**: Acts as our robust vector database handling high-dimensional query embeddings representing both ancient scripture (the Bhagavad Gita) and the user's historical context.

---

## 2. Core Functional Pipelines

EmoGita defines several interlocking AI pipelines beneath its web tier. 

### 2.1 Multimodal Emotion Fusion
To accurately map a user's emotional state, EmoGita processes audio and semantics in tandem:
1.  **Voice Component (80% Weight)**: 
    *   A custom fine-tuned `facebook/wav2vec2-base` sequence classification model extracts intonation, pitch, and prosodic markers. 
    *   Outputs a 7-dimensional probability vector `[Angry, Disgust, Fear, Happiness, Neutral, Confidence, Sadness]`.
2.  **Text Component (20% Weight)**: 
    *   The user's speech is actively transcribed using `whisper`.
    *   The transcribed string is word-tokenized (NLTK) and fed into a custom PyTorch BiLSTM (Bidirectional Long Short-Term Memory) classifier. 
    *   Outputs a supplementary 7-dimensional probability vector.
3.  **Fusion Layer**: The two probability spaces are weighted (`0.8 * voice + 0.2 * text`) to compute the final dominant emotion mathematically.

### 2.2 Recommender / RAG Pipeline
Once the situation and dominant user emotion have been classified, EmoGita executes a Retrieval-Augmented Generation (RAG) algorithm.
1.  **Query Augmentation**: The raw user transcript is synthetically modified heavily with context, structured as: `"The user is experiencing {emotion}. Their situation is: {query_text}"`
2.  **Embedding Generation**: Standardized using the lightweight `sentence-transformers/all-MiniLM-L6-v2` dense embedding model (producing 384-dimensional vectors).
3.  **Vector Search (Qdrant)**:
    *   Queries `USER_REFLECTIONS_COLLECTION` to find historical matches using a metadata filter specifically partitioned for the requesting user ID. This helps surface historical continuity ("I have been struggling with anger about exams before...").
    *   Queries `RAG_COLLECTION` (`emogita_gita`) to dynamically retrieve the Top-5 most semantically aligned verses (Chapter, Verse Number, and Text).
4.  **Generative AI Pipeline (Gemini 2.5 Flash)**:
    *   The application bundles the raw situation, retrieved historical context, the top 5 relevant scriptures, and the emotional context into a unified zero-shot generative prompt.
    *   Gemini 2.5 Flash acts as a spiritual guide, filtering out hallucination by grounding advice explicitly within the retrieved Gita verse. 

### 2.3 Expressive Emotional Telemetry (TTS)
EmoGita leverages `edge-tts` to map back the generated textual advice into auditory speech, preserving the empathy loop:
*   Instead of reading the synthesized advice flatly, EmoGita dictates output parameters dynamically. 
*   Based on the previously determined emotion, the TTS module will inject emotional modifiers (`pitch`, `rate`) and select specific narrator profiles (`GuyNeural`, `AriaNeural`) appropriate to the tone.

---

## 3. Database Schema Overview

### 3.1 Supabase Schema

#### `user_profiles`
Maintains structural information about authorized users not handled natively by the go-true auth layer.
*   **`user_id`**: Foreign key to auth.users.
*   **`email`**: User email address.
*   **`profession_category`**: Used optionally contextually.
*   **`work_description`**: General persona snapshot.

#### `emotion_history`
Powers the analytics dashboard by charting every interaction cleanly.
*   **`user_id`**: Indexed foreign key for fast historical rendering.
*   **`final_emotion`**: The computed dominant emotion (e.g., "Sadness").
*   **`emotion_probabilities`**: The raw 7D probability array (saved securely for data science monitoring/drift detection).
*   **`transcribed_text`**: The text captured during that session.
*   **`advice_summary`**: The final advice string handed back from Gemini.

#### Storage: `tts-audio` Bucket
Stores the `.mp3` synthesized advice uniquely organized via `/userId/historyId.mp3`.

### 3.2 Qdrant Schema

#### `emogita_gita`
A global collection holding all verses of the Bhagavad Gita statically processed and chunked.

#### `user_reflections`
A user-segmented collection mapping individual reflection logs.
*   **Vector Definition**: Cosine distance, Size: 384.
*   **Payload Struct**:
    *   `user_id`: UUID strictly mapping reflection to owner.
    *   `text`: Transcribed string.
    *   `emotion`: String state.
    *   `created_at`: Temporal marker.
