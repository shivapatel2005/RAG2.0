# Deploying to Render

This repo includes `render.yaml` at the project root, which defines both services as a Render "Blueprint."
You can either deploy via the Blueprint (one click, both services together) or set each service up manually
in the dashboard. Both paths are covered below.

---

## Before you start

- Get a free Groq API key: https://console.groq.com/keys
- Generate a random admin key: `openssl rand -hex 32` (or any long random string)
- Push this project to a GitHub repo — Render deploys from a connected Git repo, not a direct zip upload

---

## ⚠️ Free tier disk limitation — read this first

`render.yaml` mounts a persistent disk at `/var/data` so the FAISS index and uploaded files survive
redeploys. **Render's persistent disks require a paid plan** — they are not available on the free web
service tier. If you're deploying on the free tier:

- Remove the `disk:` block from `render.yaml` for `nnrg-backend`
- Change `VECTOR_STORE_DIR` and `UPLOAD_DIR` back to the defaults (`./vector_store`, `./uploads`)
- Understand that **every redeploy wipes the index** — it will re-seed automatically from
  `data/knowledge_base/` on startup (since that ships in the repo), but anything uploaded later through the
  admin dashboard will be lost on the next deploy
- This is fine for evaluating the chatbot with the bundled NNRG content; it's not fine for a production
  workflow where admins regularly add new documents

If document persistence matters to you in production, either upgrade to a paid Render plan for the disk, or
swap the vector store for a managed service (e.g. a hosted Postgres+pgvector instance, which Render does
offer a free tier for) — that's a code change in `app/rag/vector_store.py`, not something `render.yaml` can
fix alone.

---

## Option A: Deploy via Blueprint (recommended)

1. Push the project to GitHub.
2. In the Render dashboard: **New → Blueprint**, connect the repo, and Render will read `render.yaml` and
   propose both services.
3. Before clicking deploy, you'll be prompted for the `sync: false` env vars:
   - `GROQ_API_KEY` → your Groq key
   - `ADMIN_API_KEY` → your generated random string
4. Deploy. Render builds and starts both services.
5. Once both are live, copy the actual URLs Render assigns (they won't exactly match the placeholders in
   `render.yaml`) and update:
   - Backend's `CORS_ORIGINS` env var → your real frontend URL
   - Frontend's `VITE_API_URL` env var → your real backend URL
   - Trigger a manual redeploy of both after changing these (env var changes require a redeploy to take effect)

---

## Option B: Manual setup (no Blueprint)

### Backend service

1. **New → Web Service**, connect your repo, set:
   - **Root Directory:** `backend`
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
2. Add environment variables (Render's dashboard → Environment tab):
   ```
   LLM_PROVIDER=groq
   GROQ_API_KEY=<your key>
   GROQ_MODEL=llama-3.3-70b-versatile
   EMBEDDING_MODEL=all-MiniLM-L6-v2
   ADMIN_API_KEY=<your random string>
   CORS_ORIGINS=https://<your-frontend-name>.onrender.com
   LOG_LEVEL=INFO
   ```
3. (Paid plans only) Add a disk: mount path `/var/data`, then set `VECTOR_STORE_DIR=/var/data/vector_store`
   and `UPLOAD_DIR=/var/data/uploads`.
4. Deploy. First boot will take longer than usual — `sentence-transformers` downloads the embedding model
   weights on first use, and the app seeds the vector store from `data/knowledge_base/`.
5. Confirm it's healthy: `https://<your-backend-name>.onrender.com/health` should return
   `"llm_configured": true` and a non-zero `chunks_indexed`.

### Frontend service

1. **New → Static Site**, connect the same repo, set:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
2. Add environment variable:
   ```
   VITE_API_URL=https://<your-backend-name>.onrender.com
   ```
3. Add a rewrite rule so React Router's client-side routes don't 404 on refresh: in the Render dashboard's
   **Redirects/Rewrites** section, add `/*` → `/index.html` (Rewrite, not Redirect).
4. Deploy.

---

## After both are live

- Open the frontend URL — the site and floating chat widget should both load.
- Open `/admin` on the frontend, sign in with your `ADMIN_API_KEY`, and confirm the Documents tab lists the
  9 bundled knowledge-base files.
- Ask the chatbot something covered in the bundled docs (e.g. "What are the library timings?") to confirm
  the full retrieval → LLM round trip works against your real Groq key.

## Common Render-specific gotchas

- **Free tier services spin down when idle** and take ~30–60 seconds to wake on the next request — the
  first chatbot query after idle time will be slow, not broken. This applies to the backend; expect it.
- **CORS errors after deploy** almost always mean `CORS_ORIGINS` on the backend doesn't exactly match the
  frontend's live URL (protocol + exact subdomain matter). Double-check and redeploy.
- **`/chat/stream` looks like it's not streaming** (waits, then dumps the whole answer at once) — Render's
  proxy generally handles this fine for `uvicorn`, but if you put anything else in front of it, make sure
  response buffering is disabled, the same as the Nginx note in the main `DEPLOYMENT.md`.
- **Embedding model download is slow on first deploy** — `sentence-transformers` fetches ~80MB of model
  weights from Hugging Face on first run. Subsequent restarts on the same instance are fast since pip's
  build cache and Render's disk (if you have one) retain it; without a disk, every fresh deploy re-downloads it.
