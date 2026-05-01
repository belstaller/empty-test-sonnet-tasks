"""
Domain Entity: Conversation (Python)

Aggregate root owning a list of Messages.
Layer: domain — zero third-party imports.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from uuid import UUID

from .message import Message


@dataclass
class Conversation:
    """Mutable aggregate root — state changes routed through methods."""

    id: UUID
    title: str
    model_id: str
    messages: list[Message] = field(default_factory=list)
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))

    def __post_init__(self) -> None:
        if not self.title or not self.title.strip():
            raise ValueError("Conversation title must not be empty.")

    def add_message(self, message: Message) -> None:
        if message.conversation_id != self.id:
            raise ValueError(
                f"Message conversation_id {message.conversation_id!r} "
                f"does not match Conversation id {self.id!r}."
            )
        self.messages = [*self.messages, message]
        self.updated_at = datetime.now(timezone.utc)

    def last_messages(self, n: int) -> list[Message]:
        if n < 1:
            raise ValueError("n must be at least 1.")
        return self.messages[-n:]

    def rename(self, new_title: str) -> None:
        if not new_title or not new_title.strip():
            raise ValueError("Title must not be empty.")
        self.title = new_title.strip()
        self.updated_at = datetime.now(timezone.utc)

    def to_dict(self) -> dict:  # type: ignore[type-arg]
        return {
            "id": str(self.id),
            "title": self.title,
            "model_id": self.model_id,
            "messages": [m.to_dict() for m in self.messages],
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }
