"""
Security helpers: admin authentication, upload validation, basic input
sanitization. Kept dependency-light and explicit so behavior is easy to audit.
"""
from __future__ import annotations

import os
import re
from pathlib import Path

from fastapi import Header, HTTPException, UploadFile, status

from app.core.config import settings


# ---------------------------------------------------------------------------
# Admin auth — simple shared-secret bearer token.
# Swap this for real OAuth/session auth in a production deployment; this is
# intentionally minimal so the admin routes are protected without requiring
# a full user/auth system for what is, by spec, a single-college admin panel.
# ---------------------------------------------------------------------------
def require_admin(authorization: str = Header(default="")) -> None:
    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or malformed Authorization header. Use 'Bearer <ADMIN_API_KEY>'.",
        )
    token = authorization.removeprefix("Bearer ").strip()
    if not token or token != settings.admin_api_key:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid admin credentials.")


# ---------------------------------------------------------------------------
# Upload validation
# ---------------------------------------------------------------------------
_FILENAME_SAFE_RE = re.compile(r"[^A-Za-z0-9._-]+")


def sanitize_filename(filename: str) -> str:
    """Strip path components and unsafe characters from an uploaded filename."""
    name = Path(filename).name  # drops any directory traversal components
    name = _FILENAME_SAFE_RE.sub("_", name)
    if not name or name in {".", ".."}:
        name = "upload"
    return name[:200]


def get_extension(filename: str) -> str:
    return Path(filename).suffix.lower().lstrip(".")


def validate_upload_extension(filename: str) -> str:
    ext = get_extension(filename)
    if ext not in settings.allowed_extension_set:
        allowed = ", ".join(sorted(settings.allowed_extension_set))
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file type '.{ext}'. Allowed types: {allowed}",
        )
    return ext


async def validate_upload_size(file: UploadFile) -> bytes:
    """Read the file fully while enforcing the configured max size, return bytes."""
    max_bytes = settings.max_upload_bytes
    chunks: list[bytes] = []
    total = 0
    while True:
        chunk = await file.read(1024 * 1024)
        if not chunk:
            break
        total += len(chunk)
        if total > max_bytes:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File exceeds maximum upload size of {settings.max_upload_mb} MB.",
            )
        chunks.append(chunk)
    await file.seek(0)
    return b"".join(chunks)


# ---------------------------------------------------------------------------
# Basic input sanitization for chat / search queries
# ---------------------------------------------------------------------------
_CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")


def sanitize_text_input(text: str, max_len: int = 2000) -> str:
    if text is None:
        return ""
    text = _CONTROL_CHARS_RE.sub("", text)
    text = text.strip()
    return text[:max_len]
