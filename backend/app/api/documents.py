"""
GET /documents — list all indexed documents (public, read-only, useful for
the chatbot UI's "what can I ask about" transparency).
DELETE /documents/{doc_id} — admin-only deletion of a document and its chunks.
"""
from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import require_admin
from app.models.schemas import DocumentInfo
from app.rag.ingestion import remove_document
from app.rag.vector_store import get_vector_store

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/documents", response_model=list[DocumentInfo])
async def list_documents() -> list[DocumentInfo]:
    store = get_vector_store()
    docs = store.list_documents()
    return [
        DocumentInfo(
            doc_id=d["doc_id"],
            filename=d["filename"],
            chunk_count=d["chunk_count"],
            indexed_at=d["indexed_at"],
        )
        for d in docs
    ]


@router.delete("/documents/{doc_id}", dependencies=[Depends(require_admin)])
async def delete_document(doc_id: str) -> dict:
    store = get_vector_store()
    if not store.has_document(doc_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Document '{doc_id}' not found in index.")
    removed = remove_document(doc_id)
    logger.info("Deleted document %s (%d chunks removed)", doc_id, removed)
    return {"doc_id": doc_id, "chunks_removed": removed, "status": "deleted"}
