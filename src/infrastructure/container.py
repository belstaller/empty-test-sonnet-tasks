"""
Infrastructure: Dependency Injection Container (Python)

Wires infrastructure implementations to use cases.
Layer: infrastructure
"""

from __future__ import annotations

from functools import lru_cache

from src.infrastructure.config.settings import get_settings
from src.infrastructure.llm.open_router_llm_client import OpenRouterLlmClient
from src.infrastructure.repositories.in_memory_conversation_repository import (
    InMemoryConversationRepository,
)
from src.application.use_cases.create_conversation import CreateConversationUseCase
from src.application.use_cases.send_message import SendMessageUseCase


@lru_cache(maxsize=1)
def get_conversation_repository() -> InMemoryConversationRepository:
    return InMemoryConversationRepository()


def get_llm_client() -> OpenRouterLlmClient:
    settings = get_settings()
    return OpenRouterLlmClient(
        api_key=settings.openrouter_api_key,
        base_url=settings.openrouter_base_url,
        site_url="http://localhost:3000",
        site_name=settings.next_public_app_name,
    )


def get_create_conversation_use_case() -> CreateConversationUseCase:
    return CreateConversationUseCase(
        conversation_repository=get_conversation_repository()
    )


def get_send_message_use_case() -> SendMessageUseCase:
    return SendMessageUseCase(
        conversation_repository=get_conversation_repository(),
        llm_client=get_llm_client(),
    )
