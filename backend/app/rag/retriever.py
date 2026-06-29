"""
Retriever: thin layer over the vector store that embeds a query and returns
the top-k most relevant chunks, filtered by a minimum similarity score so
irrelevant matches don't get passed to the LLM as "context."
"""
from __future__ import annotations

import logging

from app.core.config import settings
from app.rag.embeddings import embed_query
from app.rag.vector_store import get_vector_store

logger = logging.getLogger(__name__)


def retrieve(query: str, top_k: int | None = None, score_threshold: float | None = None) -> list[dict]:
    top_k = top_k or settings.retrieval_top_k
    score_threshold = score_threshold if score_threshold is not None else settings.retrieval_score_threshold

    store = get_vector_store()
    if store.chunk_count() == 0:
        return []

    query_vector = embed_query(query)
    results = store.search(query_vector, top_k=top_k)
    filtered = [r for r in results if r["score"] >= score_threshold]
    logger.debug("Retrieved %d/%d chunks above threshold %.2f for query: %r", len(filtered), len(results), score_threshold, query)
    return filtered
