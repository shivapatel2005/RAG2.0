# NNRG Backend — FastAPI + RAG Chatbot API

See the root `README.md` for the full project overview. This file covers backend-specific details only.

## Setup

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# edit .env — set GROQ_API_KEY and ADMIN_API_KEY at minimum
uvicorn app.main:app --reload --port 8000
```

## Project layout

```
app/
├── main.py              FastAPI app, CORS, rate limiting, startup ingestion
├── api/
│   ├── chat.py            POST /chat, POST /chat/stream
│   ├── upload.py           POST /upload (admin)
│   ├── documents.py         GET /documents, DELETE /documents/{id} (admin)
│   ├── reindex.py            POST /reindex (admin)
│   └── health.py              GET /health, GET /search, GET /usage
├── core/
│   ├── config.py          pydantic-settings, reads .env
│   ├── logging_config.py   console + rotating file logging
│   └── security.py          admin auth dependency, upload validation, input sanitization
├── models/
│   └── schemas.py          Pydantic request/response models
└── rag/
    ├── document_loader.py  per-format text extraction (pdf/docx/txt/md/csv/xlsx/json/xml/html)
    ├── chunker.py            text splitting via LangChain RecursiveCharacterTextSplitter
    ├── embeddings.py          sentence-transformers wrapper + in-memory embedding cache
    ├── vector_store.py        FAISS IndexFlatIP + JSON document registry, persisted to disk
    ├── retriever.py            query embedding + similarity search + score threshold filter
    ├── llm.py                  pluggable LLM provider (Groq default; OpenAI/Gemini/Claude included)
    ├── ingestion.py             orchestrates loader -> chunker -> embeddings -> vector_store
    └── analytics.py             chatbot usage logging for the admin dashboard
```

## Testing the API directly

Interactive docs: `http://localhost:8000/docs`

```bash
# Health check
curl http://localhost:8000/health

# Ask a question
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What bus routes are available?"}'

# Raw semantic search (debugging retrieval quality)
curl "http://localhost:8000/search?q=library%20timings&top_k=5"

# Admin: upload a document
curl -X POST http://localhost:8000/upload \
  -H "Authorization: Bearer YOUR_ADMIN_API_KEY" \
  -F "file=@/path/to/document.pdf"

# Admin: full reindex
curl -X POST "http://localhost:8000/reindex?mode=full" \
  -H "Authorization: Bearer YOUR_ADMIN_API_KEY"
```

## Switching LLM providers

Set `LLM_PROVIDER` in `.env` to `groq`, `openai`, `gemini`, or `claude`, and fill in the matching API key.
All four are implemented in `app/rag/llm.py` behind the same `generate()` / `stream()` interface, so no other
code needs to change.

## Adding documents to the knowledge base

Two ways:

1. **Bundled seed data** — drop files into `data/knowledge_base/` and restart the server (it auto-ingests on
   startup if the vector store is empty), or trigger `POST /reindex?mode=full` to pick up new files without
   restarting.
2. **Admin upload** — use the `/admin` page in the frontend, or `POST /upload` directly, to add a document
   at runtime without restarting anything.
