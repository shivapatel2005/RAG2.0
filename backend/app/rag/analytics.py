"""
Lightweight usage analytics for the admin dashboard: records each chat
interaction (question, whether an answer was found, latency, timestamp) to
a local JSONL file and exposes simple aggregate stats. Intentionally not a
full analytics stack — this is a single-college admin dashboard, not a SaaS.
"""
from __future__ import annotations

import json
import threading
import time
from pathlib import Path

from app.core.config import settings, BASE_DIR

_lock = threading.Lock()
_LOG_PATH = BASE_DIR / "logs" / "chat_usage.jsonl"


def record_interaction(question: str, answered: bool, num_sources: int, latency_ms: float, provider: str) -> None:
    _LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    entry = {
        "ts": time.time(),
        "question": question[:300],
        "answered": answered,
        "num_sources": num_sources,
        "latency_ms": round(latency_ms, 1),
        "provider": provider,
    }
    with _lock:
        with open(_LOG_PATH, "a", encoding="utf-8") as f:
            f.write(json.dumps(entry) + "\n")


def get_stats(limit_recent: int = 20) -> dict:
    if not _LOG_PATH.exists():
        return {
            "total_queries": 0,
            "answered_queries": 0,
            "unanswered_queries": 0,
            "answer_rate": 0.0,
            "avg_latency_ms": 0.0,
            "recent": [],
        }

    entries = []
    with _lock:
        with open(_LOG_PATH, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    entries.append(json.loads(line))
                except json.JSONDecodeError:
                    continue

    total = len(entries)
    answered = sum(1 for e in entries if e.get("answered"))
    avg_latency = sum(e.get("latency_ms", 0) for e in entries) / total if total else 0.0

    return {
        "total_queries": total,
        "answered_queries": answered,
        "unanswered_queries": total - answered,
        "answer_rate": round(answered / total, 3) if total else 0.0,
        "avg_latency_ms": round(avg_latency, 1),
        "recent": list(reversed(entries))[:limit_recent],
    }
