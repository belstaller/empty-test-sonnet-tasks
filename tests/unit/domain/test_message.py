"""Unit tests: Message entity (Python)."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

import pytest

from src.domain.entities.message import Message, MessageRole


def make_message(**overrides):  # type: ignore[no-untyped-def]
    defaults = dict(
        id=uuid.uuid4(),
        conversation_id=uuid.uuid4(),
        role=MessageRole.USER,
        content="Hello!",
        created_at=datetime.now(timezone.utc),
    )
    return Message(**{**defaults, **overrides})


class TestMessage:
    def test_creates_valid_message(self) -> None:
        msg = make_message()
        assert msg.role == MessageRole.USER
        assert msg.content == "Hello!"

    def test_raises_on_empty_content(self) -> None:
        with pytest.raises(ValueError, match="content must not be empty"):
            make_message(content="   ")

    def test_to_dict_contains_expected_keys(self) -> None:
        msg = make_message()
        d = msg.to_dict()
        assert set(d.keys()) == {"id", "conversation_id", "role", "content", "created_at"}
