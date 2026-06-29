"""
Embeddings: wraps a sentence-transformers model behind a small interface,
with an in-memory cache keyed by text hash so re-embedding identical chunks
(e.g. on reindex of unchanged documents) is free.
"""
from __future__ import annotations

import hashlib
import logging
import threading
from functools import lru_cache

import numpy as np
from sentence_transformers import SentenceTransformer

from app.core.config import settings

logger = logging.getLogger(__name__)

_model_lock = threading.Lock()
_model: SentenceTransformer | None = None


def get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        with _model_lock:
            if _model is None:
                logger.info("Loading embedding model '%s' (first call, may take a moment)...", settings.embedding_model)
                _model = SentenceTransformer(settings.embedding_model)
                logger.info("Embedding model loaded. Dimension: %d", _model.get_sentence_embedding_dimension())
    return _model


def embedding_dimension() -> int:
    return get_model().get_sentence_embedding_dimension()


class EmbeddingCache:
    """Simple in-memory cache: text hash -> embedding vector."""

    def __init__(self, max_size: int = 20000):
        self._store: dict[str, np.ndarray] = {}
        self._max_size = max_size
        self._lock = threading.Lock()

    @staticmethod
    def _key(text: str) -> str:
        return hashlib.sha256(text.encode("utf-8")).hexdigest()

    def get(self, text: str) -> np.ndarray | None:
        return self._store.get(self._key(text))

    def set(self, text: str, vector: np.ndarray) -> None:
        with self._lock:
            if len(self._store) >= self._max_size:
                # Drop an arbitrary entry to bound memory; cache is best-effort.
                self._store.pop(next(iter(self._store)))
            self._store[self._key(text)] = vector

    def __len__(self) -> int:
        return len(self._store)


_cache = EmbeddingCache()


def embed_texts(texts: list[str], batch_size: int = 32) -> np.ndarray:
    """Embed a list of texts, using the cache for any already-seen text."""
    if not texts:
        return np.zeros((0, embedding_dimension()), dtype=np.float32)

    model = get_model()
    results: list[np.ndarray | None] = [_cache.get(t) for t in texts]

    to_embed_idx = [i for i, r in enumerate(results) if r is None]
    if to_embed_idx:
        to_embed_texts = [texts[i] for i in to_embed_idx]
        vectors = model.encode(
            to_embed_texts,
            batch_size=batch_size,
            normalize_embeddings=True,
            show_progress_bar=False,
        )
        for idx, vec in zip(to_embed_idx, vectors):
            vec = np.asarray(vec, dtype=np.float32)
            results[idx] = vec
            _cache.set(texts[idx], vec)

    return np.vstack([r for r in results]).astype(np.float32)


def embed_query(text: str) -> np.ndarray:
    return embed_texts([text])[0]


def cache_size() -> int:
    return len(_cache)
