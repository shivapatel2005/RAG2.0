"""
POST /chat (and /chat/stream) — the core RAG endpoint. Retrieves relevant
chunks, then asks the configured LLM to answer grounded strictly in that
context. If retrieval finds nothing above the similarity threshold, the
endpoint returns the fixed "couldn't find" message without calling the LLM
at all (cheaper and strictly on-spec: never answer without retrieved context).
"""
from __future__ import annotations

import logging
import time

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from slowapi import Limiter
from slowapi.util import get_remote_address
from starlette.requests import Request

from app.core.config import settings
from app.core.security import sanitize_text_input
from app.models.schemas import ChatRequest, ChatResponse, SourceCitation
from app.rag.analytics import record_interaction
from app.rag.llm import get_llm_provider
from app.rag.retriever import retrieve

logger = logging.getLogger(__name__)
router = APIRouter()
limiter = Limiter(key_func=get_remote_address)

NOT_FOUND_MESSAGE = "I couldn't find that information in the available college documents."


def _build_sources(chunks: list[dict]) -> list[SourceCitation]:
    return [
        SourceCitation(filename=c["source_filename"], snippet=c["text"][:220], score=round(c["score"], 3))
        for c in chunks
    ]


@router.post("/chat", response_model=ChatResponse)
@limiter.limit(settings.chat_rate_limit)
async def chat(request: Request, body: ChatRequest) -> ChatResponse:
    t0 = time.time()
    question = sanitize_text_input(body.message)

    if not question:
        return ChatResponse(answer=NOT_FOUND_MESSAGE, sources=[], grounded=False, latency_ms=0.0)

    chunks = retrieve(question)
    if not chunks:
        latency = (time.time() - t0) * 1000
        record_interaction(question, answered=False, num_sources=0, latency_ms=latency, provider=settings.llm_provider)
        return ChatResponse(answer=NOT_FOUND_MESSAGE, sources=[], grounded=False, latency_ms=round(latency, 1))

    provider = get_llm_provider()
    answer = await provider.generate(question, chunks)
    latency = (time.time() - t0) * 1000

    grounded = NOT_FOUND_MESSAGE.lower() not in answer.lower()
    record_interaction(question, answered=grounded, num_sources=len(chunks), latency_ms=latency, provider=settings.llm_provider)

    return ChatResponse(answer=answer, sources=_build_sources(chunks), grounded=grounded, latency_ms=round(latency, 1))


@router.post("/chat/stream")
@limiter.limit(settings.chat_rate_limit)
async def chat_stream(request: Request, body: ChatRequest):
    question = sanitize_text_input(body.message)
    t0 = time.time()

    if not question:
        async def empty_gen():
            yield NOT_FOUND_MESSAGE
        return StreamingResponse(empty_gen(), media_type="text/plain")

    chunks = retrieve(question)

    if not chunks:
        async def not_found_gen():
            record_interaction(question, answered=False, num_sources=0, latency_ms=(time.time() - t0) * 1000, provider=settings.llm_provider)
            yield NOT_FOUND_MESSAGE
        return StreamingResponse(not_found_gen(), media_type="text/plain")

    provider = get_llm_provider()

    async def gen():
        full = []
        async for piece in provider.stream(question, chunks):
            full.append(piece)
            yield piece
        answer_text = "".join(full)
        grounded = NOT_FOUND_MESSAGE.lower() not in answer_text.lower()
        record_interaction(question, answered=grounded, num_sources=len(chunks), latency_ms=(time.time() - t0) * 1000, provider=settings.llm_provider)

    return StreamingResponse(gen(), media_type="text/plain")
