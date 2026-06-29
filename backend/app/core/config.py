"""
Centralized application configuration.

All runtime configuration is loaded from environment variables (see .env.example).
Nothing in this module should hardcode secrets.
"""
from __future__ import annotations

from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent  # backend/


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # LLM provider
    llm_provider: str = "groq"

    groq_api_key: str = ""
    groq_model: str = "llama-3.3-70b-versatile"

    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"

    gemini_api_key: str = ""
    gemini_model: str = "gemini-1.5-flash"

    anthropic_api_key: str = ""
    claude_model: str = "claude-3-5-haiku-20241022"

    # Embeddings
    embedding_model: str = "all-MiniLM-L6-v2"

    # Vector store
    vector_store_dir: str = "./vector_store"
    vector_store_index_name: str = "nnrg_index"

    # Chunking
    chunk_size: int = 800
    chunk_overlap: int = 120

    # Retrieval
    retrieval_top_k: int = 4
    retrieval_score_threshold: float = 0.30

    # Uploads
    upload_dir: str = "./uploads"
    max_upload_mb: int = 20
    allowed_extensions: str = "pdf,docx,txt,md,csv,xlsx,xls,json,xml,html"

    # Admin
    admin_api_key: str = "change_this_to_a_long_random_secret"

    # CORS
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    # Server
    host: str = "0.0.0.0"
    port: int = 8000
    log_level: str = "INFO"

    # Rate limits
    chat_rate_limit: str = "20/minute"
    upload_rate_limit: str = "10/minute"

    # Knowledge base seed directory (bundled docs that ship with the app)
    knowledge_base_dir: str = "./data/knowledge_base"

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def allowed_extension_set(self) -> set[str]:
        return {e.strip().lower().lstrip(".") for e in self.allowed_extensions.split(",") if e.strip()}

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mb * 1024 * 1024

    def resolve(self, relative: str) -> Path:
        """Resolve a path relative to the backend/ directory."""
        p = Path(relative)
        if p.is_absolute():
            return p
        return (BASE_DIR / p).resolve()


settings = Settings()
