"""
Infrastructure: Settings (Python)

All environment variable access is centralised here via pydantic-settings.
Layer: infrastructure
"""

from __future__ import annotations

from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env.local",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # OpenRouter
    openrouter_api_key: str = Field(
        ..., description="Your OpenRouter API key"
    )
    openrouter_base_url: str = Field(
        default="https://openrouter.ai/api/v1",
        description="OpenRouter API base URL",
    )
    openrouter_model: str = Field(
        default="anthropic/claude-3-5-sonnet",
        description="Default model identifier",
    )

    # Server
    python_api_host: str = Field(default="0.0.0.0")
    python_api_port: int = Field(default=8000)

    # App
    next_public_app_name: str = Field(default="Sonnet OpenRouter Connection")


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return the cached settings singleton."""
    return Settings()  # type: ignore[call-arg]
