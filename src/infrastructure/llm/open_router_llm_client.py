"""
Infrastructure: OpenRouterLlmClient (Python)

Implements ILlmClient using the OpenAI-compatible OpenRouter API.
Uses the `openai` Python package pointed at the OpenRouter base URL.
Layer: infrastructure — third-party imports (openai) are allowed here.
"""

from __future__ import annotations

from openai import AsyncOpenAI

from src.application.ports.i_llm_client import (
    ILlmClient,
    LlmCompletionRequest,
    LlmCompletionResponse,
    TokenUsage,
)


class OpenRouterLlmClient(ILlmClient):
    def __init__(
        self,
        api_key: str,
        base_url: str = "https://openrouter.ai/api/v1",
        site_url: str | None = None,
        site_name: str | None = None,
    ) -> None:
        if not api_key:
            raise ValueError(
                "OpenRouterLlmClient: api_key is required. Set OPENROUTER_API_KEY."
            )
        extra_headers: dict[str, str] = {}
        if site_url:
            extra_headers["HTTP-Referer"] = site_url
        if site_name:
            extra_headers["X-Title"] = site_name

        self._client = AsyncOpenAI(
            api_key=api_key,
            base_url=base_url,
            default_headers=extra_headers,
        )

    async def complete(self, request: LlmCompletionRequest) -> LlmCompletionResponse:
        try:
            response = await self._client.chat.completions.create(
                model=request.model_id,
                messages=[
                    {"role": m.role, "content": m.content} for m in request.messages
                ],
                max_tokens=request.max_tokens,
                temperature=request.temperature,
            )
            choice = response.choices[0]
            if not choice.message or not choice.message.content:
                raise RuntimeError("OpenRouter returned an empty response.")

            usage: TokenUsage | None = None
            if response.usage:
                usage = TokenUsage(
                    prompt_tokens=response.usage.prompt_tokens,
                    completion_tokens=response.usage.completion_tokens,
                    total_tokens=response.usage.total_tokens,
                )

            return LlmCompletionResponse(
                content=choice.message.content,
                model_id=response.model,
                usage=usage,
            )
        except Exception as exc:
            # Re-raise as a plain RuntimeError so callers don't depend on openai types
            raise RuntimeError(f"LLM request failed: {exc}") from exc
