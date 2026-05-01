"""
Use Case: SendMessage (Python)

Appends the user message, calls the LLM, appends the reply, persists.
Layer: application
"""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

from src.domain.entities.conversation import Conversation
from src.domain.entities.message import Message, MessageRole
from src.domain.exceptions.domain_exceptions import ConversationNotFoundException
from src.domain.repositories.i_conversation_repository import IConversationRepository
from src.domain.value_objects.prompt_text import PromptText
from src.application.dtos.conversation_dtos import (
    ConversationDto,
    MessageDto,
    SendMessageInputDto,
    SendMessageOutputDto,
)
from src.application.ports.i_llm_client import ILlmClient, LlmCompletionRequest, LlmMessage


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


class SendMessageUseCase:
    def __init__(
        self,
        conversation_repository: IConversationRepository,
        llm_client: ILlmClient,
        max_context_messages: int = 20,
    ) -> None:
        self._repo = conversation_repository
        self._llm = llm_client
        self._max_context = max_context_messages

    async def execute(self, dto: SendMessageInputDto) -> SendMessageOutputDto:
        # 1. Validate prompt via domain value object
        prompt = PromptText(dto.content)

        # 2. Load conversation
        conversation = await self._repo.find_by_id(uuid.UUID(dto.conversation_id))
        if conversation is None:
            raise ConversationNotFoundException(dto.conversation_id)

        now = datetime.now(timezone.utc)

        # 3. Append user message
        user_message = Message(
            id=uuid.uuid4(),
            conversation_id=conversation.id,
            role=MessageRole.USER,
            content=prompt.value,
            created_at=now,
        )
        conversation.add_message(user_message)

        # 4. Build context window (domain service logic inlined — simple enough here)
        system_msgs = [m for m in conversation.messages if m.role == MessageRole.SYSTEM]
        turn_msgs = [m for m in conversation.messages if m.role != MessageRole.SYSTEM]
        recent_turns = turn_msgs[-self._max_context :]

        context: list[LlmMessage] = []
        if system_msgs:
            context.append(LlmMessage(role="system", content=system_msgs[-1].content))
        for msg in recent_turns:
            context.append(LlmMessage(role=msg.role.value, content=msg.content))

        # 5. Call LLM through the port
        response = await self._llm.complete(
            LlmCompletionRequest(
                model_id=conversation.model_id,
                messages=context,
                max_tokens=4096,
                temperature=0.7,
            )
        )

        # 6. Append assistant message
        assistant_message = Message(
            id=uuid.uuid4(),
            conversation_id=conversation.id,
            role=MessageRole.ASSISTANT,
            content=response.content,
            created_at=datetime.now(timezone.utc),
        )
        conversation.add_message(assistant_message)

        # 7. Persist
        await self._repo.save(conversation)

        # 8. Return DTOs
        return SendMessageOutputDto(
            user_message=_message_to_dto(user_message),
            assistant_message=_message_to_dto(assistant_message),
            conversation=_conversation_to_dto(conversation),
        )
