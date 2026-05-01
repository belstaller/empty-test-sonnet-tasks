"""
Domain Entity: Message (Python)

Represents a single message within a Conversation.
Layer: domain — zero third-party imports.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from uuid import UUID


class MessageRole(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


@dataclass(frozen=True)
class Message:
    """Immutable message entity — identity is carried by ``id``."""

    id: UUID
    conversation_id: UUID
    role: MessageRole
    content: str
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))

    def __post_init__(self) -> None:
        if not self.content or not self.content.strip():
            raise ValueError("Message content must not be empty.")

    def to_dict(self) -> dict[str, str]:
        return {
            "id": str(self.id),
            "conversation_id": str(self.conversation_id),
            "role": self.role.value,
            "content": self.content,
            "created_at": self.created_at.isoformat(),
        }
