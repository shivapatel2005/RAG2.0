# NNRG College Website + RAG AI Chatbot

A production-ready website for **Nalla Narasimha Reddy Group of Institutions (NNRG)**, built from the
college's own documentation, with an integrated Retrieval-Augmented Generation (RAG) chatbot that answers
questions strictly from official NNRG documents.

> **Honest scope note:** the only source material provided for this build was a single Word document
> (`NNRG_College_Documentation.docx`) — there was no existing website HTML/CSS/JS to "clone." Every page in
> this site was built from scratch using only the facts in that document. Where the document didn't cover a
> topic (faculty bios, gallery photos, notices, academic calendar, IQAC/NAAC/NBA reports), the page still
> exists but shows a clearly labeled placeholder instead of invented content.

---

## ⚠️ Important: this could not be fully tested in the build environment

This project was generated in a sandboxed environment **with no internet access and no ability to run
`pip install` or `npm install`**. I syntax-checked every Python file (`py_compile`) and bundled the entire
React app end-to-end with esbuild (zero errors, all imports resolve) — but I could not actually boot the
FastAPI server or the Vite dev server, run a live RAG query, or click through the UI in a browser.

**Please test locally after extracting this zip**, following the steps below. If something doesn't run,
it's most likely a small dependency-version mismatch rather than a structural problem — the code paths,
imports, and data wiring have all been verified.

---

## What's included

```
nnrg/
├── backend/                 FastAPI + RAG chatbot
│   ├── app/
│   │   ├── api/              chat, upload, documents, reindex, health, search routes
│   │   ├── core/              config, logging, security (admin auth, upload validation)
│   │   ├── models/             Pydantic schemas
│   │   └── rag/                document loaders, chunker, embeddings, FAISS vector store,
│   │                           retriever, LLM provider abstraction, ingestion pipeline, analytics
│   ├── data/knowledge_base/   Markdown + JSON knowledge base, generated from the NNRG docx
│   ├── uploads/                admin-uploaded files land here
│   ├── vector_store/            FAISS index + metadata persist here
│   ├── requirements.txt
│   └── .env.example
└── frontend/                 React 19 + Vite + Tailwind website
    ├── src/
    │   ├── pages/              Home, About, Admissions, Departments, Courses, Faculty,
    │   │                       Placements, Training & Placement, Gallery, Events, News,
    │   │                       Notices, Examination Cell, Academic Calendar, Library,
    │   │                       Hostel, Transport, Research, IQAC, NAAC, NBA, Contact,
    │   │                       Downloads, Student Services, admin/ (dashboard)
    │   ├── components/
    │   │   ├── chatbot/         floating chat widget, markdown renderer, citations, typing indicator
    │   │   ├── admin/            upload/documents/reindex/status panels
    │   │   ├── layout/            Navbar, Footer
    │   │   └── ui/                shared primitives (PageHero, Section, DataTable, etc.)
    │   ├── data/siteContent.json  structured site content (same source as backend's knowledge base)
    │   └── context/               theme + admin-auth React contexts
    └── package.json
```

---

## Quick start

### 1. Backend (FastAPI + RAG)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env:
#   - Get a FREE Groq API key at https://console.groq.com/keys
#   - Set GROQ_API_KEY=your_key_here
#   - Set ADMIN_API_KEY to a long random string (used to access /admin in the frontend)

uvicorn app.main:app --reload --port 8000
```

On first run, the backend automatically ingests every file in `data/knowledge_base/` (markdown + JSON
already generated from the NNRG docx) into the FAISS vector index. No manual upload step is required for
the bundled content. Check `http://localhost:8000/health` and `http://localhost:8000/docs` once it's up.

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173`. The Vite dev server proxies `/api/*` to `http://localhost:8000` (see
`vite.config.js`), so the frontend and backend talk to each other automatically in development.

### 3. Admin Dashboard

Visit `http://localhost:5173/admin` and sign in with the `ADMIN_API_KEY` value from your backend `.env`.
From there you can upload new documents, delete documents, trigger a full or partial reindex, and view
chatbot usage stats and system health.

---

## Getting a free Groq API key

1. Go to **https://console.groq.com/keys**
2. Sign up (free) and create an API key
3. Paste it into `backend/.env` as `GROQ_API_KEY=...`
4. Restart the backend

Groq's free tier is what this build defaults to (`LLM_PROVIDER=groq`). The code is written so you can swap
to OpenAI, Gemini, or Claude instead by changing `LLM_PROVIDER` in `.env` and filling in the matching key —
see `app/rag/llm.py`.

---

## How the RAG pipeline works

1. **Load** — `app/rag/document_loader.py` extracts text from PDF, DOCX, TXT, Markdown, CSV, Excel, JSON,
   XML, and HTML files using format-appropriate parsers (pypdf, python-docx, openpyxl, BeautifulSoup, etc.).
2. **Chunk** — `app/rag/chunker.py` splits extracted text into ~800-character overlapping chunks using
   LangChain's `RecursiveCharacterTextSplitter`, preserving paragraph/sentence boundaries where possible.
3. **Embed** — `app/rag/embeddings.py` wraps a `sentence-transformers` model (default: `all-MiniLM-L6-v2`)
   with an in-memory cache so re-embedding identical chunks during reindex is free.
4. **Store** — `app/rag/vector_store.py` is a FAISS `IndexFlatIP` (cosine similarity via normalized vectors)
   persisted to disk, with a parallel JSON document registry for the admin dashboard.
5. **Retrieve** — `app/rag/retriever.py` embeds the user's question and returns the top-k most similar
   chunks, filtered by a minimum similarity score so irrelevant matches are dropped before reaching the LLM.
6. **Generate** — `app/rag/llm.py` sends the retrieved chunks plus the question to the configured LLM with a
   system prompt that forbids answering outside the provided context. If retrieval finds nothing above the
   threshold, the backend returns the fixed "I couldn't find that information…" message **without calling
   the LLM at all** — the chatbot never improvises.

---

## API Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/chat` | none | Full RAG response with sources |
| POST | `/chat/stream` | none | Same, streamed token-by-token |
| POST | `/upload` | admin | Upload + index a new document |
| GET | `/documents` | none | List indexed documents |
| DELETE | `/documents/{doc_id}` | admin | Remove a document from the index |
| POST | `/reindex?mode=reembed\|full` | admin | Re-embed chunks, or full rebuild |
| GET | `/health` | none | Index size, embedding model, LLM config status |
| GET | `/search?q=...` | none | Raw semantic search, no LLM generation |
| GET | `/usage` | none | Chatbot usage stats for the admin dashboard |

Admin routes expect `Authorization: Bearer <ADMIN_API_KEY>`.

---

## Security notes

- Upload extension and size are validated server-side (`app/core/security.py`); the allow-list comes from
  `ALLOWED_EXTENSIONS` in `.env`.
- Filenames are sanitized (path traversal stripped, unsafe characters replaced) before being written to disk.
- Admin routes (`/upload`, `DELETE /documents/{id}`, `/reindex`) require a bearer token matching
  `ADMIN_API_KEY`. This is a simple shared-secret scheme appropriate for a single-college admin panel — swap
  in real session/OAuth auth if you need multi-admin support.
- Chat/search input is stripped of control characters and length-capped before use.
- Rate limiting (`slowapi`) is applied to `/chat` and `/upload` — tune via `CHAT_RATE_LIMIT` /
  `UPLOAD_RATE_LIMIT` in `.env`.
- **The admin key is never written to the browser's localStorage** — it's held in memory only for the
  session, so refreshing the admin dashboard requires signing in again. This trades convenience for not
  leaving a long-lived secret sitting in browser storage.
- `.env` is never committed — only `.env.example` ships with placeholder values. Generate a long random
  string for `ADMIN_API_KEY` in any real deployment.

---

## Known gaps (placeholders, not invented content)

Per the "no hallucination" rule, the following pages render with a clearly marked placeholder notice instead
of fabricated content, because the source documentation didn't cover them:

- Faculty — no department-wise faculty directory (library & sports staff *are* real and shown)
- Gallery — no campus photos provided
- Notices — no notice board content provided
- Academic Calendar — no calendar provided
- Examination Cell — no exam timetables/results archive provided
- IQAC / NAAC / NBA — accreditation status is real; SSR/AQAR documents are not provided
- Admissions — eligibility criteria / step-by-step process not detailed in the source doc
- Downloads — no downloadable forms/brochures provided
- Hostel — only Girls Hostel info was in the source doc; Boys Hostel is a placeholder

Uploading the missing source documents through the admin dashboard will make the chatbot aware of them
immediately; updating the corresponding page content requires editing
`frontend/src/data/siteContent.json` (and optionally the matching file in `backend/data/knowledge_base/`).

---

## Deployment

See `DEPLOYMENT.md` for production deployment notes (build commands, environment variables, reverse proxy
considerations, and a checklist before going live).
