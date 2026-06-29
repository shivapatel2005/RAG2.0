# Deployment Guide

## Backend (FastAPI)

### Production server

Don't use `uvicorn --reload` in production. Run behind a process manager with multiple workers:

```bash
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

Or with Gunicorn + Uvicorn workers:

```bash
pip install gunicorn
gunicorn app.main:app -k uvicorn.workers.UvicornWorker -w 4 -b 0.0.0.0:8000
```

### Environment variables

Copy `.env.example` to `.env` and set real values. At minimum for production:

- `GROQ_API_KEY` (or whichever `LLM_PROVIDER` you choose) — get a free key at https://console.groq.com/keys
- `ADMIN_API_KEY` — a long random string, e.g. `openssl rand -hex 32`
- `CORS_ORIGINS` — your real frontend domain(s), comma-separated
- `VECTOR_STORE_DIR`, `UPLOAD_DIR` — point these at a persistent volume/disk if deploying to a container
  platform with ephemeral storage (otherwise the index and uploaded files vanish on redeploy)

### Reverse proxy (Nginx example)

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:8000/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_buffering off;          # important for /chat/stream to actually stream
    proxy_read_timeout 120s;
}
```

`proxy_buffering off` matters — without it, Nginx will buffer the whole streaming response before
forwarding it, defeating the point of `/chat/stream`.

### Persistent storage

The vector store (`vector_store/`) and uploaded files (`uploads/`) must live on a persistent volume in any
container/serverless deployment, or every redeploy wipes the chatbot's knowledge base back to whatever's in
`data/knowledge_base/` (which still seeds automatically on startup if the store is empty, so this is a
"loses uploaded docs" risk, not a "site breaks" risk).

---

## Frontend (React + Vite)

### Build

```bash
cd frontend
npm install
npm run build
```

This produces a static `dist/` folder. Serve it with any static host (Nginx, Vercel, Netlify, S3 + CloudFront,
etc.).

### Environment variable

Set `VITE_API_URL` at build time to point at your deployed backend, e.g.:

```bash
VITE_API_URL=https://api.yourdomain.com npm run build
```

If unset, the app defaults to `/api`, which only works if your static host also proxies `/api/*` to the
backend (the Vite dev server does this automatically via `vite.config.js`, but a static production deploy
needs an equivalent reverse-proxy rule — see the Nginx example above).

### Nginx example for serving the built frontend

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/nnrg/dist;

    location / {
        try_files $uri /index.html;   # React Router needs this for client-side routes
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8000/;
        proxy_buffering off;
    }
}
```

---

## Pre-launch checklist

- [ ] Set a real, random `ADMIN_API_KEY` (not the placeholder from `.env.example`)
- [ ] Set a real `GROQ_API_KEY` (or other provider key) and confirm `/health` reports `llm_configured: true`
- [ ] Set `CORS_ORIGINS` to your actual frontend domain (remove `localhost` entries)
- [ ] Point `VECTOR_STORE_DIR` and `UPLOAD_DIR` at persistent storage
- [ ] Run a full reindex (`POST /reindex?mode=full`) once after deployment to confirm the knowledge base
      loads correctly in the production environment
- [ ] Test `/chat/stream` through your actual reverse proxy — confirm tokens arrive incrementally, not all
      at once (a sign that something is buffering the stream)
- [ ] Replace placeholder pages (Gallery, Notices, Academic Calendar, Faculty directory, etc.) with real
      content as it becomes available, and upload the corresponding source documents via the admin dashboard
      so the chatbot can answer questions about them too
- [ ] Confirm rate limits (`CHAT_RATE_LIMIT`, `UPLOAD_RATE_LIMIT`) are appropriate for expected traffic
