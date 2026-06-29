"""
POST /upload — admin-only endpoint to add a new document to the knowledge
base. Validates extension and size, saves to uploads/, then runs it through
the ingestion pipeline immediately (load -> chunk -> embed -> index).
"""
from __future__ import annotations

import logging
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, status

from app.core.config import settings
from app.core.security import (
    require_admin,
    sanitize_filename,
    validate_upload_extension,
    validate_upload_size,
)
from app.models.schemas import UploadResponse
from app.rag.ingestion import ingest_file

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/upload", response_model=UploadResponse, dependencies=[Depends(require_admin)])
async def upload_document(file: UploadFile) -> UploadResponse:
    if not file.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No filename provided.")

    validate_upload_extension(file.filename)
    content = await validate_upload_size(file)

    safe_name = sanitize_filename(file.filename)
    upload_dir = Path(settings.resolve(settings.upload_dir))
    upload_dir.mkdir(parents=True, exist_ok=True)
    dest_path = upload_dir / safe_name

    dest_path.write_bytes(content)
    logger.info("Saved upload '%s' (%d bytes) to %s", safe_name, len(content), dest_path)

    try:
        result = ingest_file(dest_path, original_filename=safe_name)
    except Exception as exc:
        logger.exception("Ingestion failed for uploaded file %s", safe_name)
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc

    return UploadResponse(**result)
