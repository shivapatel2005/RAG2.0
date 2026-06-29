"""
Pydantic schemas for API requests and responses. Kept in one module since
the API surface is small and the schemas are simple.
"""
from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    history: list[dict[str, str]] = Field(default_factory=list, description="Prior turns: [{role, content}, ...]")


class SourceCitation(BaseModel):
    filename: str
    snippet: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceCitation]
    grounded: bool
    latency_ms: float


class DocumentInfo(BaseModel):
    doc_id: str
    filename: str
    chunk_count: int
    indexed_at: float


class UploadResponse(BaseModel):
    doc_id: str
    filename: str
    chunks: int
    status: str
    seconds: float


class ReindexResponse(BaseModel):
    documents_processed: int
    total_chunks: int
    details: list[dict[str, Any]]


class HealthResponse(BaseModel):
    status: str
    documents_indexed: int
    chunks_indexed: int
    embedding_model: str
    llm_provider: str
    llm_configured: bool


class SearchResult(BaseModel):
    filename: str
    text: str
    score: float
    metadata: dict[str, Any]


class SearchResponse(BaseModel):
    query: str
    results: list[SearchResult]


class UsageStatsResponse(BaseModel):
    total_queries: int
    answered_queries: int
    unanswered_queries: int
    answer_rate: float
    avg_latency_ms: float
    recent: list[dict[str, Any]]
