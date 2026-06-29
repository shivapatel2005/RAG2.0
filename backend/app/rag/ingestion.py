"""
Ingestion pipeline: the single place that wires document_loader -> chunker
-> embeddings -> vector_store together, for both the admin "upload one file"
flow and the startup "index the bundled knowledge_base/ directory" flow.
"""
from __future__ import annotations

import hashlib
import logging
import time
from pathlib import Path

from app.rag.chunker import chunk_sections
from app.rag.document_loader import load_document
from app.rag.embeddings import embed_texts
from app.rag.vector_store import get_vector_store

logger = logging.getLogger(__name__)


def make_doc_id(filename: str) -> str:
    """Deterministic id from filename, so re-uploading the same filename
    replaces rather than duplicates (caller decides whether to remove first)."""
    h = hashlib.sha1(filename.encode("utf-8")).hexdigest()[:10]
    stem = Path(filename).stem.lower().replace(" ", "-")[:40]
    return f"{stem}-{h}"


def ingest_file(path: Path, original_filename: str | None = None) -> dict:
    """Load, chunk, embed, and store a single file. Returns an ingestion summary.
    If a document with the same id already exists, it is replaced (old chunks removed first)."""
    filename = original_filename or path.name
    doc_id = make_doc_id(filename)
    store = get_vector_store()

    t0 = time.time()
    sections = load_document(path)
    if not sections:
        logger.warning("No extractable text found in %s", filename)
        return {"doc_id": doc_id, "filename": filename, "chunks": 0, "status": "empty", "seconds": round(time.time() - t0, 2)}

    chunks = chunk_sections(sections, doc_id=doc_id, source_filename=filename)
    if not chunks:
        return {"doc_id": doc_id, "filename": filename, "chunks": 0, "status": "empty", "seconds": round(time.time() - t0, 2)}

    if store.has_document(doc_id):
        store.remove_document(doc_id)

    texts = [c.text for c in chunks]
    vectors = embed_texts(texts)
    added = store.add(chunks, vectors, doc_filename=filename, doc_id=doc_id)

    elapsed = round(time.time() - t0, 2)
    logger.info("Ingested '%s' -> %d chunks in %.2fs", filename, added, elapsed)
    return {"doc_id": doc_id, "filename": filename, "chunks": added, "status": "indexed", "seconds": elapsed}


def ingest_directory(directory: Path, extensions: set[str]) -> list[dict]:
    """Ingest every supported file in a directory (non-recursive is fine for
    the bundled knowledge_base/, but this walks recursively for flexibility)."""
    results = []
    if not directory.exists():
        logger.warning("Knowledge base directory %s does not exist; skipping seed ingestion.", directory)
        return results
    for path in sorted(directory.rglob("*")):
        if path.is_file() and path.suffix.lower().lstrip(".") in extensions:
            try:
                results.append(ingest_file(path))
            except Exception:
                logger.exception("Failed to ingest %s during directory scan", path)
                results.append({"doc_id": None, "filename": path.name, "chunks": 0, "status": "error"})
    return results


def remove_document(doc_id: str) -> int:
    store = get_vector_store()
    return store.remove_document(doc_id)


def rebuild_index() -> dict:
    """Re-embed all currently stored chunks (e.g. after switching embedding
    model). Does not re-read source files; for a full re-ingest from scratch
    use the admin 'reindex from knowledge base' flow instead."""
    store = get_vector_store()
    t0 = time.time()
    count = store.rebuild_all(embed_texts)
    return {"chunks_reembedded": count, "seconds": round(time.time() - t0, 2)}


def full_reindex_from_knowledge_base(knowledge_base_dir: Path, extensions: set[str]) -> dict:
    """Clear the vector store entirely and re-ingest everything from the
    knowledge base directory plus any previously uploaded files retained on
    disk under uploads/. This is the admin-facing 'Rebuild Index' action."""
    store = get_vector_store()
    store.clear()
    results = ingest_directory(knowledge_base_dir, extensions)
    return {
        "documents_processed": len(results),
        "total_chunks": sum(r["chunks"] for r in results),
        "details": results,
    }
