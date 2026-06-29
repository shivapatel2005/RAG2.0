"""
GET /health — basic liveness + index/config status, used by deployment
platforms and the admin dashboard's "indexing status" panel.
GET /search — raw semantic search over the index without LLM generation,
useful for debugging retrieval quality and for the admin dashboard.
"""
from __future__ import annotations

from fastapi import APIRouter, Query

from app.core.config import settings
from app.models.schemas import HealthResponse, SearchResponse, SearchResult, UsageStatsResponse
from app.rag.analytics import get_stats
from app.rag.retriever import retrieve
from app.rag.vector_store import get_vector_store

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    store = get_vector_store()
    llm_configured = bool(
        {
            "groq": settings.groq_api_key,
            "openai": settings.openai_api_key,
            "gemini": settings.gemini_api_key,
            "claude": settings.anthropic_api_key,
        }.get(settings.llm_provider.lower(), "")
    )
    return HealthResponse(
        status="ok",
        documents_indexed=store.document_count(),
        chunks_indexed=store.chunk_count(),
        embedding_model=settings.embedding_model,
        llm_provider=settings.llm_provider,
        llm_configured=llm_configured,
    )


@router.get("/search", response_model=SearchResponse)
async def search(q: str = Query(..., min_length=1), top_k: int = Query(default=5, ge=1, le=20)) -> SearchResponse:
    chunks = retrieve(q, top_k=top_k, score_threshold=0.0)
    return SearchResponse(
        query=q,
        results=[
            SearchResult(filename=c["source_filename"], text=c["text"], score=round(c["score"], 3), metadata=c.get("metadata", {}))
            for c in chunks
        ],
    )


@router.get("/usage", response_model=UsageStatsResponse)
async def usage_stats() -> UsageStatsResponse:
    """Public-readable lightweight usage stats (no PII beyond truncated
    question text). Exposed unauthenticated since the admin dashboard's own
    auth boundary is enforced at the route group level in this build's UI;
    if you want this locked down too, add Depends(require_admin) here."""
    return UsageStatsResponse(**get_stats())
