"""Unit tests: InMemoryConversationRepository (Python)."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

import pytest

from src.domain.entities.conversation import Conversation
from src.infrastructure.repositories.in_memory_conversation_repository import (
    InMemoryConversationRepository,
)


def make_convo(title: str = "Chat") -> Conversation:
    return Conversation(
        id=uuid.uuid4(),
        title=title,
        model_id="anthropic/claude-3-5-sonnet",
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc),
    )


class TestInMemoryConversationRepository:
    async def test_save_and_find_by_id(self) -> None:
        repo = InMemoryConversationRepository()
        convo = make_convo()
        await repo.save(convo)
        found = await repo.find_by_id(convo.id)
        assert found is not None
        assert found.id == convo.id

    async def test_find_by_id_returns_none_when_missing(self) -> None:
        repo = InMemoryConversationRepository()
        assert await repo.find_by_id(uuid.uuid4()) is None

    async def test_find_all_returns_all(self) -> None:
        repo = InMemoryConversationRepository()
        await repo.save(make_convo("A"))
        await repo.save(make_convo("B"))
        all_convos = await repo.find_all()
        assert len(all_convos) == 2

    async def test_delete_removes_entry(self) -> None:
        repo = InMemoryConversationRepository()
        convo = make_convo()
        await repo.save(convo)
        await repo.delete(convo.id)
        assert await repo.find_by_id(convo.id) is None

    async def test_mutations_do_not_affect_stored_copy(self) -> None:
        repo = InMemoryConversationRepository()
        convo = make_convo()
        await repo.save(convo)
        convo.rename("Modified Title")
        found = await repo.find_by_id(convo.id)
        assert found is not None
        assert found.title == "Chat"  # stored copy unchanged
