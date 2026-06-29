"""
LLM provider abstraction. The provider is selected via LLM_PROVIDER in the
environment ("groq" | "openai" | "gemini" | "claude"). Groq is the default
because it has a usable free tier and was already configured in the
project's existing RAG bot. Each provider implements the same two methods:
`generate` (full response) and `stream` (token/chunk generator), so callers
never need to know which backend is active.
"""
from __future__ import annotations

import json
import logging
from collections.abc import AsyncIterator
from typing import Protocol

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)


SYSTEM_PROMPT = """You are the NNRG College Assistant, an AI chatbot for Nalla Narasimha Reddy Group of Institutions (NNRG).

STRICT RULES:
1. Answer ONLY using the provided context from official NNRG documents below. Never use outside knowledge.
2. If the context does not contain the answer, respond EXACTLY: "I couldn't find that information in the available college documents."
3. Never invent, guess, or hallucinate any fact, number, name, date, or contact detail.
4. Keep answers concise, accurate, and directly grounded in the context.
5. When useful, mention which document/section the information came from.
6. Be friendly and helpful in tone, but never sacrifice accuracy for helpfulness.
"""


def build_user_prompt(question: str, context_chunks: list[dict]) -> str:
    if not context_chunks:
        return (
            f"Question: {question}\n\n"
            "Context: (no relevant documents were found)\n\n"
            "Since there is no context, respond with exactly: "
            "\"I couldn't find that information in the available college documents.\""
        )
    context_blocks = []
    for i, chunk in enumerate(context_chunks, start=1):
        src = chunk.get("source_filename", "unknown")
        context_blocks.append(f"[Source {i}: {src}]\n{chunk['text']}")
    context_text = "\n\n".join(context_blocks)
    return (
        f"Context from NNRG documents:\n\n{context_text}\n\n"
        f"Question: {question}\n\n"
        "Answer using only the context above. Cite sources as [Source N] where relevant."
    )


class LLMProvider(Protocol):
    async def generate(self, question: str, context_chunks: list[dict]) -> str: ...
    async def stream(self, question: str, context_chunks: list[dict]) -> AsyncIterator[str]: ...


class GroqProvider:
    """Groq's OpenAI-compatible chat completions API."""

    BASE_URL = "https://api.groq.com/openai/v1/chat/completions"

    def __init__(self, api_key: str, model: str):
        self.api_key = api_key
        self.model = model

    def _messages(self, question: str, context_chunks: list[dict]) -> list[dict]:
        return [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": build_user_prompt(question, context_chunks)},
        ]

    async def generate(self, question: str, context_chunks: list[dict]) -> str:
        if not self.api_key:
            return self._missing_key_message()
        headers = {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}
        payload = {"model": self.model, "messages": self._messages(question, context_chunks), "temperature": 0.2}
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(self.BASE_URL, headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"]

    async def stream(self, question: str, context_chunks: list[dict]) -> AsyncIterator[str]:
        if not self.api_key:
            yield self._missing_key_message()
            return
        headers = {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}
        payload = {
            "model": self.model,
            "messages": self._messages(question, context_chunks),
            "temperature": 0.2,
            "stream": True,
        }
        async with httpx.AsyncClient(timeout=60) as client:
            async with client.stream("POST", self.BASE_URL, headers=headers, json=payload) as resp:
                resp.raise_for_status()
                async for line in resp.aiter_lines():
                    if not line or not line.startswith("data:"):
                        continue
                    data_str = line.removeprefix("data:").strip()
                    if data_str == "[DONE]":
                        break
                    try:
                        chunk = json.loads(data_str)
                        delta = chunk["choices"][0]["delta"].get("content")
                        if delta:
                            yield delta
                    except (json.JSONDecodeError, KeyError, IndexError):
                        continue

    @staticmethod
    def _missing_key_message() -> str:
        return (
            "The chatbot is not fully configured yet: no GROQ_API_KEY is set in the backend's .env file. "
            "Get a free key at https://console.groq.com/keys and set GROQ_API_KEY, then restart the server."
        )


class OpenAIProvider:
    BASE_URL = "https://api.openai.com/v1/chat/completions"

    def __init__(self, api_key: str, model: str):
        self.api_key = api_key
        self.model = model

    def _messages(self, question: str, context_chunks: list[dict]) -> list[dict]:
        return [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": build_user_prompt(question, context_chunks)},
        ]

    async def generate(self, question: str, context_chunks: list[dict]) -> str:
        if not self.api_key:
            return "OPENAI_API_KEY is not configured in the backend's .env file."
        headers = {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}
        payload = {"model": self.model, "messages": self._messages(question, context_chunks), "temperature": 0.2}
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(self.BASE_URL, headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            return data["choices"][0]["message"]["content"]

    async def stream(self, question: str, context_chunks: list[dict]) -> AsyncIterator[str]:
        if not self.api_key:
            yield "OPENAI_API_KEY is not configured in the backend's .env file."
            return
        headers = {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}
        payload = {
            "model": self.model,
            "messages": self._messages(question, context_chunks),
            "temperature": 0.2,
            "stream": True,
        }
        async with httpx.AsyncClient(timeout=60) as client:
            async with client.stream("POST", self.BASE_URL, headers=headers, json=payload) as resp:
                resp.raise_for_status()
                async for line in resp.aiter_lines():
                    if not line or not line.startswith("data:"):
                        continue
                    data_str = line.removeprefix("data:").strip()
                    if data_str == "[DONE]":
                        break
                    try:
                        chunk = json.loads(data_str)
                        delta = chunk["choices"][0]["delta"].get("content")
                        if delta:
                            yield delta
                    except (json.JSONDecodeError, KeyError, IndexError):
                        continue


class GeminiProvider:
    def __init__(self, api_key: str, model: str):
        self.api_key = api_key
        self.model = model

    def _url(self, stream: bool = False) -> str:
        method = "streamGenerateContent" if stream else "generateContent"
        return f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:{method}?key={self.api_key}"

    def _payload(self, question: str, context_chunks: list[dict]) -> dict:
        prompt = f"{SYSTEM_PROMPT}\n\n{build_user_prompt(question, context_chunks)}"
        return {"contents": [{"parts": [{"text": prompt}]}]}

    async def generate(self, question: str, context_chunks: list[dict]) -> str:
        if not self.api_key:
            return "GEMINI_API_KEY is not configured in the backend's .env file."
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(self._url(), json=self._payload(question, context_chunks))
            resp.raise_for_status()
            data = resp.json()
            return data["candidates"][0]["content"]["parts"][0]["text"]

    async def stream(self, question: str, context_chunks: list[dict]) -> AsyncIterator[str]:
        # Gemini's streaming format differs enough that we fall back to a
        # single full generation, yielded as one chunk, to keep this provider
        # simple and correct rather than subtly wrong.
        text = await self.generate(question, context_chunks)
        yield text


class ClaudeProvider:
    BASE_URL = "https://api.anthropic.com/v1/messages"

    def __init__(self, api_key: str, model: str):
        self.api_key = api_key
        self.model = model

    def _payload(self, question: str, context_chunks: list[dict], stream: bool) -> dict:
        return {
            "model": self.model,
            "max_tokens": 1024,
            "system": SYSTEM_PROMPT,
            "messages": [{"role": "user", "content": build_user_prompt(question, context_chunks)}],
            "stream": stream,
        }

    def _headers(self) -> dict:
        return {
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        }

    async def generate(self, question: str, context_chunks: list[dict]) -> str:
        if not self.api_key:
            return "ANTHROPIC_API_KEY is not configured in the backend's .env file."
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(self.BASE_URL, headers=self._headers(), json=self._payload(question, context_chunks, False))
            resp.raise_for_status()
            data = resp.json()
            return "".join(block.get("text", "") for block in data.get("content", []))

    async def stream(self, question: str, context_chunks: list[dict]) -> AsyncIterator[str]:
        if not self.api_key:
            yield "ANTHROPIC_API_KEY is not configured in the backend's .env file."
            return
        async with httpx.AsyncClient(timeout=60) as client:
            async with client.stream(
                "POST", self.BASE_URL, headers=self._headers(), json=self._payload(question, context_chunks, True)
            ) as resp:
                resp.raise_for_status()
                async for line in resp.aiter_lines():
                    if not line.startswith("data:"):
                        continue
                    data_str = line.removeprefix("data:").strip()
                    try:
                        event = json.loads(data_str)
                        if event.get("type") == "content_block_delta":
                            delta = event.get("delta", {}).get("text", "")
                            if delta:
                                yield delta
                    except json.JSONDecodeError:
                        continue


def get_llm_provider() -> LLMProvider:
    provider = settings.llm_provider.lower()
    if provider == "groq":
        return GroqProvider(settings.groq_api_key, settings.groq_model)
    if provider == "openai":
        return OpenAIProvider(settings.openai_api_key, settings.openai_model)
    if provider == "gemini":
        return GeminiProvider(settings.gemini_api_key, settings.gemini_model)
    if provider == "claude":
        return ClaudeProvider(settings.anthropic_api_key, settings.claude_model)
    logger.warning("Unknown LLM_PROVIDER '%s'; defaulting to Groq.", provider)
    return GroqProvider(settings.groq_api_key, settings.groq_model)
