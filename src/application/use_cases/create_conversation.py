"""
Use Case: CreateConversation (Python)

Creates and persists a new Conversation aggregate.
Layer: application
"""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

from src.domain.entities.conversation import Conversation
from src.domain.entities.message import Message, MessageRole
from src.domain.repositories.i_conversation_repository import IConversationRepository
from src.application.dtos.conversation_dtos import (
    ConversationDto,
    CreateConversationInputDto,
    MessageDto,
)


def _message_to_dto(message: Message) -> MessageDto:
    return MessageDto(
        id=str(message.id),
        conversation_id=str(message.conversation_id),
        role=message.role.value,
        content=message.content,
        created_at=message.created_at.isoformat(),
    )


def _conversation_to_dto(conversation: Conversation) -> ConversationDto:
    return ConversationDto(
        id=str(conversation.id),
        title=conversation.title,
        model_id=conversation.model_id,
        messages=[_message_to_dto(m) for m in conversation.messages],
        created_at=conversation.created_at.isoformat(),
        updated_at=conversation.updated_at.isoformat(),
    )


class CreateConversationUseCase:
    def __init__(self, conversation_repository: IConversationRepository) -> None:
        self._repo = conversation_repository

    async def execute(self, dto: CreateConversationInputDto) -> ConversationDto:
        conversation_id = uuid.uuid4()
        now = datetime.now(timezone.utc)
        messages: list[Message] = []

        if dto.system_prompt and dto.system_prompt.strip():
            messages.append(
                Message(
                    id=uuid.uuid4(),
                    conversation_id=conversation_id,
                    role=MessageRole.SYSTEM,
                    content=dto.system_prompt.strip(),
                    created_at=now,
                )
            )

        conversation = Conversation(
            id=conversation_id,
            title=dto.title,
            model_id=dto.model_id,
            messages=messages,
            created_at=now,
            updated_at=now,
        )

        await self._repo.save(conversation)
        return _conversation_to_dto(conversation)
