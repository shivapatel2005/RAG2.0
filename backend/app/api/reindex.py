"""
POST /reindex — admin-only. Two modes:
  - ?mode=reembed (default): re-embeds existing chunks in place (fast, use
    after changing embedding model).
  - ?mode=full: clears the index and re-ingests everything from the bundled
    knowledge_base/ directory plus any files in uploads/ (slower, full rebuild).
"""
from __future__ import annotations

import logging
from pathlib import Path

from fastapi import APIRouter, Depends, Query

from app.core.config import settings
from app.core.security import require_admin
from app.rag.ingestion import full_reindex_from_knowledge_base, ingest_directory, rebuild_index
from app.rag.vector_store import get_vector_store

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/reindex", dependencies=[Depends(require_admin)])
async def reindex(mode: str = Query(default="reembed", pattern="^(reembed|full)$")) -> dict:
    if mode == "full":
        store = get_vector_store()
        store.clear()
        kb_dir = Path(settings.resolve(settings.knowledge_base_dir))
        upload_dir = Path(settings.resolve(settings.upload_dir))
        extensions = settings.allowed_extension_set

        kb_results = ingest_directory(kb_dir, extensions)
        upload_results = ingest_directory(upload_dir, extensions)
        all_results = kb_results + upload_results

        logger.info("Full reindex complete: %d documents processed.", len(all_results))
        return {
            "mode": "full",
            "documents_processed": len(all_results),
            "total_chunks": sum(r["chunks"] for r in all_results),
            "details": all_results,
        }

    result = rebuild_index()
    logger.info("Re-embed reindex complete: %s", result)
    return {"mode": "reembed", **result}
