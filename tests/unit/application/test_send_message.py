"""Unit tests: SendMessageUseCase (Python)."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from unittest.mock import AsyncMock

import pytest

from src.application.dtos.conversation_dtos import SendMessageInputDto
from src.application.ports.i_llm_client import LlmCompletionResponse
from src.application.use_cases.send_message import SendMessageUseCase
from src.domain.entities.conversation import Conversation
from src.domain.exceptions.domain_exceptions import ConversationNotFoundException
from src.infrastructure.repositories.in_memory_conversation_repository import (
    InMemoryConversationRepository,
)


@pytest.fixture()
def repo() -> InMemoryConversationRepository:
    return InMemoryConversationRepository()


@pytest.fixture()
def mock_llm() -> AsyncMock:
    llm = AsyncMock()
    llm.complete.return_value = LlmCompletionResponse(
        content="Hello from Claude!",
        model_id="anthropic/claude-3-5-sonnet",
    )
    return llm


@pytest.fixture()
async def saved_conversation(repo: InMemoryConversationRepository) -> Conversation:
    convo = Conversation(
        id=uuid.uuid4(),
        title="Test",
        model_id="anthropic/claude-3-5-sonnet",
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc),
    )
    await repo.save(convo)
    return convo


class TestSendMessageUseCase:
    async def test_sends_message_and_returns_reply(
        self,
        repo: InMemoryConversationRepository,
        mock_llm: AsyncMock,
        saved_conversation: Conversation,
    ) -> None:
        use_case = SendMessageUseCase(repo, mock_llm)
        result = await use_case.execute(
            SendMessageInputDto(
                conversation_id=str(saved_conversation.id),
                content="Hi there!",
            )
        )

        assert result.user_message.content == "Hi there!"
        assert result.assistant_message.content == "Hello from Claude!"
        assert result.user_message.role == "user"
        assert result.assistant_message.role == "assistant"

    async def test_raises_when_conversation_not_found(
        self,
        repo: InMemoryConversationRepository,
        mock_llm: AsyncMock,
    ) -> None:
        use_case = SendMessageUseCase(repo, mock_llm)
        with pytest.raises(ConversationNotFoundException):
            await use_case.execute(
                SendMessageInputDto(
                    conversation_id=str(uuid.uuid4()),
                    content="hello",
                )
            )

    async def test_llm_receives_correct_context(
        self,
        repo: InMemoryConversationRepository,
        mock_llm: AsyncMock,
        saved_conversation: Conversation,
    ) -> None:
        use_case = SendMessageUseCase(repo, mock_llm)
        await use_case.execute(
            SendMessageInputDto(
                conversation_id=str(saved_conversation.id),
                content="What is 2+2?",
            )
        )

        mock_llm.complete.assert_called_once()
        call_args = mock_llm.complete.call_args[0][0]
        assert call_args.model_id == "anthropic/claude-3-5-sonnet"
        user_messages = [m for m in call_args.messages if m.role == "user"]
        assert any("2+2" in m.content for m in user_messages)
