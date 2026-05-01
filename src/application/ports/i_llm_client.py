"""
Port Interface: ILlmClient (Python)

The application layer defines what it needs from an LLM.
Infrastructure provides the concrete implementation.
Layer: application
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field


@dataclass
class LlmMessage:
    role: str  # "user" | "assistant" | "system"
    content: str


@dataclass
class LlmCompletionRequest:
    model_id: str
    messages: list[LlmMessage]
    max_tokens: int = 4096
    temperature: float = 0.7


@dataclass
class TokenUsage:
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int


@dataclass
class LlmCompletionResponse:
    content: str
    model_id: str
    usage: TokenUsage | None = field(default=None)


class ILlmClient(ABC):
    @abstractmethod
    async def complete(self, request: LlmCompletionRequest) -> LlmCompletionResponse: ...
