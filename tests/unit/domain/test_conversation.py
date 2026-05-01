"""Unit tests: Conversation entity (Python)."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

import pytest

from src.domain.entities.conversation import Conversation
from src.domain.entities.message import Message, MessageRole


def make_conversation(**overrides):  # type: ignore[no-untyped-def]
    defaults = dict(
        id=uuid.uuid4(),
        title="Test Chat",
        model_id="anthropic/claude-3-5-sonnet",
        messages=[],
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc),
    )
    return Conversation(**{**defaults, **overrides})


class TestConversation:
    def test_creates_valid_conversation(self) -> None:
        convo = make_conversation()
        assert convo.title == "Test Chat"
        assert convo.messages == []

    def test_raises_on_empty_title(self) -> None:
        with pytest.raises(ValueError, match="title must not be empty"):
            make_conversation(title="  ")

    def test_add_message_appends(self) -> None:
        convo = make_conversation()
        msg = Message(
            id=uuid.uuid4(),
            conversation_id=convo.id,
            role=MessageRole.USER,
            content="Hi",
            created_at=datetime.now(timezone.utc),
        )
        convo.add_message(msg)
        assert len(convo.messages) == 1

    def test_add_message_wrong_conversation_raises(self) -> None:
        convo = make_conversation()
        msg = Message(
            id=uuid.uuid4(),
            conversation_id=uuid.uuid4(),  # different id
            role=MessageRole.USER,
            content="Hi",
            created_at=datetime.now(timezone.utc),
        )
        with pytest.raises(ValueError, match="does not match"):
            convo.add_message(msg)

    def test_rename(self) -> None:
        convo = make_conversation()
        convo.rename("New Title")
        assert convo.title == "New Title"
