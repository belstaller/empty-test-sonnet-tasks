"""
Infrastructure: InMemoryConversationRepository (Python)

In-memory implementation of IConversationRepository.
Layer: infrastructure — may use third-party libs; no interfaces imports.
"""

from __future__ import annotations

import copy
from uuid import UUID

from src.domain.entities.conversation import Conversation
from src.domain.repositories.i_conversation_repository import IConversationRepository


class InMemoryConversationRepository(IConversationRepository):
    """Thread-safe (GIL-protected) dict-backed store for development and tests."""

    def __init__(self) -> None:
        self._store: dict[UUID, Conversation] = {}

    async def save(self, conversation: Conversation) -> None:
        # Deep-copy to prevent external mutation of stored state
        self._store[conversation.id] = copy.deepcopy(conversation)

    async def find_by_id(self, id: UUID) -> Conversation | None:
        stored = self._store.get(id)
        return copy.deepcopy(stored) if stored else None

    async def find_all(self) -> list[Conversation]:
        conversations = [copy.deepcopy(c) for c in self._store.values()]
        return sorted(conversations, key=lambda c: c.updated_at, reverse=True)

    async def delete(self, id: UUID) -> None:
        self._store.pop(id, None)
