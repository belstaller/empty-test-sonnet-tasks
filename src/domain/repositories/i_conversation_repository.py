"""
Repository Interface: IConversationRepository (Python)

Defines the contract for persisting and retrieving Conversations.
Layer: domain — zero third-party imports.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from uuid import UUID

from src.domain.entities.conversation import Conversation


class IConversationRepository(ABC):
    @abstractmethod
    async def save(self, conversation: Conversation) -> None: ...

    @abstractmethod
    async def find_by_id(self, id: UUID) -> Conversation | None: ...

    @abstractmethod
    async def find_all(self) -> list[Conversation]: ...

    @abstractmethod
    async def delete(self, id: UUID) -> None: ...
