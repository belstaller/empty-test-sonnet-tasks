"""
Integration tests: FastAPI HTTP layer.

Uses httpx.AsyncClient with the FastAPI test client.
The LLM is mocked so no real API key is needed.
"""

from __future__ import annotations

from unittest.mock import AsyncMock, patch

import pytest
from httpx import ASGITransport, AsyncClient

from src.application.ports.i_llm_client import LlmCompletionResponse


@pytest.fixture()
def mock_llm_complete() -> AsyncMock:
    mock = AsyncMock(
        return_value=LlmCompletionResponse(
            content="Mocked assistant reply",
            model_id="anthropic/claude-3-5-sonnet",
        )
    )
    return mock


@pytest.fixture()
async def client(mock_llm_complete: AsyncMock) -> AsyncClient:
    # Patch the LLM client before importing the app to avoid env-var reads
    with patch(
        "src.infrastructure.container.get_llm_client",
        return_value=AsyncMock(complete=mock_llm_complete),
    ):
        # Also patch settings to avoid requiring a real .env.local in CI
        with patch(
            "src.infrastructure.config.settings.Settings",
            return_value=AsyncMock(
                openrouter_api_key="test-key",
                openrouter_base_url="https://openrouter.ai/api/v1",
                openrouter_model="anthropic/claude-3-5-sonnet",
                python_api_host="0.0.0.0",
                python_api_port=8000,
                next_public_app_name="Test App",
            ),
        ):
            from src.interfaces.python_api.main import app

            async with AsyncClient(
                transport=ASGITransport(app=app), base_url="http://test"
            ) as ac:
                yield ac


class TestHealthEndpoint:
    async def test_health_returns_ok(self, client: AsyncClient) -> None:
        response = await client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "ok"
