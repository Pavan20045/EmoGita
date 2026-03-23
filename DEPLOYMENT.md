# Deploying EmoGita

This guide explains how to deploy the EmoGita project. The architecture uses:
1. **Frontend**: Vercel (React SPA)
2. **Backend**: Hugging Face Spaces (Flask API via Docker, generous 16GB free RAM)

---

## 1. Backend Deployment (Hugging Face Spaces)

Hugging Face Spaces is ideal because it provides ample memory for the large AI models (PyTorch, Whisper, Wav2Vec2) and natively handles large model files via Git LFS.

### Step 1: Create a Space
1. Go to [Hugging Face Spaces](https://huggingface.co/spaces) and click **Create new Space**.
2. **Space Name**: `emogita-backend` (or similar).
3. **License**: Choose your preference (e.g., MIT).
4. **Select the Space SDK**: Choose **Docker**.
5. **Space Hardware**: Choose the **Free (2 vCPU, 16GB RAM)** option.
6. Click **Create Space**.

### Step 2: Connect to GitHub
Because you have pushed your large model files (`.pth`) to GitHub using Git LFS along with this code, you can deploy to Hugging Face directly from GitHub!

1. In the Space creation screen (or Settings later), look for the option to **Sync with Git repository** or **Duplicate this Space**. The easiest way is to push code directly:
    - Hugging Face allows you to connect a Space to a GitHub repository directly via GitHub Actions or the "Docker" template using external code. 
    - However, since your repo is on GitHub, the simplest native way is:
      1. Ensure you push all code and models to the `UI` branch on GitHub.
      2. In Hugging Face Spaces, clone the Space URL locally.
      3. Point the Space repo to your GitHub remote, or just drag and drop the `.pth` and code files into the HF interface in the **Files and versions** tab if you prefer absolute simplicity. 
      *(Note: If you use the Hugging Face GitHub integration app, it will sync automatically!)*

### Step 3: Configure Secrets (Environment Variables)
In your Hugging Face Space dashboard:
1. Go to **Settings** -> **Variables and secrets**.
2. Under **Secrets**, click **New secret**.
3. Add the following secrets (refer to `Backend/.env.example`):
   - `GEMINI_API_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `Cluster_End_point`
   - `Api_Key`
   - *(Optional)* `FRONTEND_URL` (Set this to your Vercel URL later to restrict CORS).

Hugging Face will automatically build the Docker image and start the application. Once it says "Running", your backend is live. Note your Space's direct URL (e.g., `https://username-emogita-backend.hf.space`). You can find this by clicking "Embed this Space" or viewing the raw frame source.

---

## 2. Frontend Deployment (Vercel)

Vercel will easily host the React frontend and automatically route the SPA correctly thanks to `vercel.json`.

### Step 1: Prepare GitHub Repository
Ensure all your code (including the `frontend/` folder) is pushed to your GitHub repository. Note: The `Backend/` `.pth` files remain ignored in GitHub due to `.gitignore`; they only live in the Hugging Face repo.

### Step 2: Deploy to Vercel
1. Log in to [Vercel](https://vercel.com/) and click **Add New** -> **Project**.
2. Import your GitHub repository.
3. In the **Configure Project** section:
   - **Framework Preset**: Create React App
   - **Root Directory**: `frontend` (Click edit and select the `frontend` folder).
4. In the **Environment Variables** section, add:
   - `REACT_APP_SUPABASE_URL`: (Your Supabase URL)
   - `REACT_APP_SUPABASE_ANON_KEY`: (Your Supabase Anon Key)
   - `REACT_APP_API_BASE`: This should be your Hugging Face Space URL (e.g., `https://username-emogita-backend.hf.space`). **Do not include a trailing slash.**
5. Click **Deploy**.

Vercel will build and deploy your React application! 

---

## Troubleshooting

- **500 Errors on Frontend**: Check the Network tab in your browser. If requests are blocked, ensure your `REACT_APP_API_BASE` is perfectly matching the Hugging Face URL.
- **Backend crashes on Hugging Face**: Go to the **Logs** tab in your Hugging Face Space. Wait for the initial Docker build to finish. If NLTK fails to download, the Dockerfile is configured to pre-download it, but ensure your Space has internet access.
- **Missing Models**: Ensure you actually uploaded `emotion_model.pth` and `lstm_text_emotion.pth` to the Hugging Face repository using Git LFS.
