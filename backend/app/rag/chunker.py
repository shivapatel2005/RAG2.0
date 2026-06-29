"""
Chunking: turns LoadedSection objects into fixed-size, overlapping text
chunks suitable for embedding. Uses LangChain's RecursiveCharacterTextSplitter
which respects natural boundaries (paragraphs, sentences) before falling
back to hard character splits.
"""
from __future__ import annotations

import hashlib
import time
from dataclasses import dataclass, field
from typing import Any

from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.core.config import settings
from app.rag.document_loader import LoadedSection


@dataclass
class Chunk:
    chunk_id: str
    text: str
    doc_id: str
    source_filename: str
    metadata: dict[str, Any] = field(default_factory=dict)
    created_at: float = field(default_factory=time.time)


def _make_chunk_id(doc_id: str, index: int, text: str) -> str:
    h = hashlib.sha1(f"{doc_id}:{index}:{text[:50]}".encode("utf-8")).hexdigest()[:12]
    return f"{doc_id}-{index}-{h}"


def chunk_sections(
    sections: list[LoadedSection],
    doc_id: str,
    source_filename: str,
    chunk_size: int | None = None,
    chunk_overlap: int | None = None,
) -> list[Chunk]:
    """Split a list of loaded sections into Chunk objects ready for embedding."""
    chunk_size = chunk_size or settings.chunk_size
    chunk_overlap = chunk_overlap or settings.chunk_overlap

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
    )

    chunks: list[Chunk] = []
    index = 0
    for section in sections:
        pieces = splitter.split_text(section.text)
        for piece in pieces:
            piece = piece.strip()
            if not piece:
                continue
            meta = dict(section.metadata)
            chunks.append(
                Chunk(
                    chunk_id=_make_chunk_id(doc_id, index, piece),
                    text=piece,
                    doc_id=doc_id,
                    source_filename=source_filename,
                    metadata=meta,
                )
            )
            index += 1
    return chunks
