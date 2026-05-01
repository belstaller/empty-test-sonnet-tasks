"""
FastAPI Router: Conversations (Python)

Thin HTTP controllers — validate input, call use case, serialize output.
Layer: interfaces
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from src.application.dtos.conversation_dtos import (
    ConversationDto,
    CreateConversationInputDto,
    SendMessageInputDto,
    SendMessageOutputDto,
)
from src.domain.exceptions.domain_exceptions import ConversationNotFoundException
from src.infrastructure.container import (
    get_create_conversation_use_case,
    get_send_message_use_case,
)

router = APIRouter(prefix="/conversations", tags=["conversations"])


# ---- Request/response schemas for the HTTP layer ----

class CreateConversationRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    model_id: str = "anthropic/claude-3-5-sonnet"
    system_prompt: str | None = Field(default=None, max_length=4000)


class SendMessageRequest(BaseModel):
    content: str = Field(min_length=1, max_length=32_000)


# ---- Route handlers ----

@router.post("/", response_model=ConversationDto, status_code=201)
async def create_conversation(body: CreateConversationRequest) -> ConversationDto:
    use_case = get_create_conversation_use_case()
    return await use_case.execute(
        CreateConversationInputDto(
            title=body.title,
            model_id=body.model_id,
            system_prompt=body.system_prompt,
        )
    )


@router.post(
    "/{conversation_id}/messages",
    response_model=SendMessageOutputDto,
    status_code=201,
)
async def send_message(
    conversation_id: str,
    body: SendMessageRequest,
) -> SendMessageOutputDto:
    use_case = get_send_message_use_case()
    try:
        return await use_case.execute(
            SendMessageInputDto(
                conversation_id=conversation_id,
                content=body.content,
            )
        )
    except ConversationNotFoundException as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except RuntimeError as exc:
        if "LLM request failed" in str(exc):
            raise HTTPException(status_code=502, detail=str(exc)) from exc
        raise
