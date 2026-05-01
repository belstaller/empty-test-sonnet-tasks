"""
DTOs: Conversation & Message (Python)

Plain Pydantic models used as input/output contracts for use cases.
Layer: application
"""

from __future__ import annotations

from pydantic import BaseModel, Field


class MessageDto(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    created_at: str


class ConversationDto(BaseModel):
    id: str
    title: str
    model_id: str
    messages: list[MessageDto] = Field(default_factory=list)
    created_at: str
    updated_at: str


# ---- Input DTOs ----

class SendMessageInputDto(BaseModel):
    conversation_id: str
    content: str = Field(min_length=1, max_length=32_000)


class CreateConversationInputDto(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    model_id: str = "anthropic/claude-3-5-sonnet"
    system_prompt: str | None = None


# ---- Output DTOs ----

class SendMessageOutputDto(BaseModel):
    user_message: MessageDto
    assistant_message: MessageDto
    conversation: ConversationDto
