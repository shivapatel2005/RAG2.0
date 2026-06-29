"""
Vector store: a FAISS index plus a parallel metadata store, persisted to disk
so the index survives restarts. Supports incremental add (new documents) and
removal (deleting a document's chunks) without a full rebuild, plus an
explicit rebuild_all for when a full re-embed is desired.
"""
from __future__ import annotations

import json
import logging
import pickle
import threading
from dataclasses import asdict
from pathlib import Path

import faiss
import numpy as np

from app.core.config import settings
from app.rag.chunker import Chunk
from app.rag.embeddings import embedding_dimension

logger = logging.getLogger(__name__)


class VectorStore:
    """
    Thread-safe wrapper around a FAISS IndexFlatIP (cosine similarity via
    normalized vectors) plus a metadata list kept in lockstep with the index.

    FAISS IndexFlatIP doesn't support deletion by id directly in a simple way
    for the flat index, so removal is implemented by rebuilding the index from
    the retained metadata (kept correct in-memory + on disk; only triggered
    on delete, which is an infrequent admin action).
    """

    def __init__(self):
        self._lock = threading.RLock()
        self._dir = Path(settings.resolve(settings.vector_store_dir))
        self._dir.mkdir(parents=True, exist_ok=True)
        self._index_path = self._dir / f"{settings.vector_store_index_name}.faiss"
        self._meta_path = self._dir / f"{settings.vector_store_index_name}.meta.pkl"
        self._registry_path = self._dir / "documents.json"

        self._index: faiss.Index | None = None
        self._metadata: list[dict] = []  # parallel to index vectors, in insertion order
        self._registry: dict[str, dict] = {}  # doc_id -> {filename, chunk_count, indexed_at, ...}

        self._load()

    # -- persistence -----------------------------------------------------
    def _load(self) -> None:
        with self._lock:
            if self._index_path.exists() and self._meta_path.exists():
                try:
                    self._index = faiss.read_index(str(self._index_path))
                    with open(self._meta_path, "rb") as f:
                        self._metadata = pickle.load(f)
                    logger.info("Loaded vector store with %d vectors.", self._index.ntotal)
                except Exception:
                    logger.exception("Failed to load existing vector store; starting fresh.")
                    self._index = None
                    self._metadata = []
            if self._registry_path.exists():
                try:
                    self._registry = json.loads(self._registry_path.read_text(encoding="utf-8"))
                except Exception:
                    logger.exception("Failed to load document registry; starting fresh.")
                    self._registry = {}

    def _persist(self) -> None:
        with self._lock:
            if self._index is not None:
                faiss.write_index(self._index, str(self._index_path))
            with open(self._meta_path, "wb") as f:
                pickle.dump(self._metadata, f)
            self._registry_path.write_text(json.dumps(self._registry, indent=2), encoding="utf-8")

    # -- core ops ----------------------------------------------------------
    def _ensure_index(self) -> faiss.Index:
        if self._index is None:
            dim = embedding_dimension()
            self._index = faiss.IndexFlatIP(dim)
        return self._index

    def add(self, chunks: list[Chunk], vectors: np.ndarray, doc_filename: str, doc_id: str) -> int:
        """Add chunks + their embeddings to the index. Returns count added."""
        if len(chunks) == 0:
            return 0
        with self._lock:
            index = self._ensure_index()
            index.add(vectors)
            for chunk in chunks:
                self._metadata.append(
                    {
                        "chunk_id": chunk.chunk_id,
                        "doc_id": chunk.doc_id,
                        "source_filename": chunk.source_filename,
                        "text": chunk.text,
                        "metadata": chunk.metadata,
                    }
                )
            self._registry[doc_id] = {
                "doc_id": doc_id,
                "filename": doc_filename,
                "chunk_count": self._registry.get(doc_id, {}).get("chunk_count", 0) + len(chunks),
                "indexed_at": __import__("time").time(),
            }
            self._persist()
            return len(chunks)

    def remove_document(self, doc_id: str) -> int:
        """Remove all chunks belonging to doc_id, rebuilding the index from
        retained vectors. Returns number of chunks removed."""
        with self._lock:
            if self._index is None:
                return 0
            keep_indices = [i for i, m in enumerate(self._metadata) if m["doc_id"] != doc_id]
            removed = len(self._metadata) - len(keep_indices)
            if removed == 0:
                return 0

            if not keep_indices:
                dim = embedding_dimension()
                self._index = faiss.IndexFlatIP(dim)
                self._metadata = []
            else:
                # Rebuild: reconstruct retained vectors from the old index.
                old_index = self._index
                dim = old_index.d
                retained_vectors = np.vstack(
                    [old_index.reconstruct(i) for i in keep_indices]
                ).astype(np.float32)
                new_index = faiss.IndexFlatIP(dim)
                new_index.add(retained_vectors)
                self._index = new_index
                self._metadata = [self._metadata[i] for i in keep_indices]

            self._registry.pop(doc_id, None)
            self._persist()
            return removed

    def search(self, query_vector: np.ndarray, top_k: int) -> list[dict]:
        """Return top_k metadata dicts with similarity scores, best first."""
        with self._lock:
            if self._index is None or self._index.ntotal == 0:
                return []
            q = query_vector.reshape(1, -1).astype(np.float32)
            scores, indices = self._index.search(q, min(top_k, self._index.ntotal))
            results = []
            for score, idx in zip(scores[0], indices[0]):
                if idx == -1:
                    continue
                meta = dict(self._metadata[idx])
                meta["score"] = float(score)
                results.append(meta)
            return results

    def rebuild_all(self, embed_fn) -> int:
        """Re-embed every chunk currently in the metadata store from scratch.
        Useful after changing the embedding model or chunking strategy upstream
        (the caller is responsible for re-loading + re-chunking source docs and
        calling clear() + add() per document; this helper just re-embeds
        in place using the given embed_fn over current chunk texts)."""
        with self._lock:
            if not self._metadata:
                return 0
            texts = [m["text"] for m in self._metadata]
            vectors = embed_fn(texts)
            dim = vectors.shape[1]
            new_index = faiss.IndexFlatIP(dim)
            new_index.add(vectors.astype(np.float32))
            self._index = new_index
            self._persist()
            return len(texts)

    def clear(self) -> None:
        with self._lock:
            self._index = None
            self._metadata = []
            self._registry = {}
            self._persist()

    # -- introspection -------------------------------------------------------
    def list_documents(self) -> list[dict]:
        with self._lock:
            return list(self._registry.values())

    def document_count(self) -> int:
        with self._lock:
            return len(self._registry)

    def chunk_count(self) -> int:
        with self._lock:
            return len(self._metadata)

    def has_document(self, doc_id: str) -> bool:
        with self._lock:
            return doc_id in self._registry


_store: VectorStore | None = None
_store_lock = threading.Lock()


def get_vector_store() -> VectorStore:
    global _store
    if _store is None:
        with _store_lock:
            if _store is None:
                _store = VectorStore()
    return _store
