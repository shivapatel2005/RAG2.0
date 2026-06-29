"""
NNRG College Website — RAG Chatbot Backend
FastAPI application entrypoint.

On startup, ingests the bundled knowledge_base/ directory (if the index is
empty) so the chatbot works out of the box without a manual upload step.
"""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from app.api import chat, documents, health, reindex, upload
from app.core.config import settings
from app.core.logging_config import setup_logging
from app.rag.ingestion import ingest_directory
from app.rag.vector_store import get_vector_store

setup_logging()
logger = logging.getLogger(__name__)

limiter = Limiter(key_func=get_remote_address)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting NNRG backend. LLM provider: %s | Embedding model: %s", settings.llm_provider, settings.embedding_model)

    store = get_vector_store()
    if store.chunk_count() == 0:
        kb_dir = Path(settings.resolve(settings.knowledge_base_dir))
        logger.info("Vector store is empty — seeding from knowledge base at %s", kb_dir)
        results = ingest_directory(kb_dir, settings.allowed_extension_set)
        total_chunks = sum(r["chunks"] for r in results)
        logger.info("Seed ingestion complete: %d documents, %d chunks.", len(results), total_chunks)
    else:
        logger.info("Vector store already has %d chunks across %d documents; skipping seed ingestion.", store.chunk_count(), store.document_count())

    yield
    logger.info("Shutting down NNRG backend.")


app = FastAPI(
    title="NNRG College Assistant API",
    description="RAG-powered chatbot and content API for the NNRG college website.",
    version="1.0.0",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled exception while processing %s %s", request.method, request.url)
    return JSONResponse(status_code=500, content={"detail": "Internal server error. Check server logs for details."})


app.include_router(chat.router, tags=["chat"])
app.include_router(upload.router, tags=["upload"])
app.include_router(documents.router, tags=["documents"])
app.include_router(reindex.router, tags=["admin"])
app.include_router(health.router, tags=["system"])


@app.get("/")
async def root():
    return {
        "name": "NNRG College Assistant API",
        "status": "running",
        "docs": "/docs",
        "health": "/health",
    }
