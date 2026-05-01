"""
Python API Entry Point — FastAPI application.

Run with:
    python src/interfaces/python_api/main.py
or:
    uvicorn src.interfaces.python_api.main:app --reload --port 8000

Layer: interfaces
"""

from __future__ import annotations

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.interfaces.python_api.routers.conversations import router as conversations_router

app = FastAPI(
    title="Sonnet OpenRouter Connection — Python API",
    description=(
        "Python backend service providing LLM conversation management "
        "via the OpenRouter API gateway."
    ),
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS — allow Next.js dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(conversations_router, prefix="/api")


@app.get("/health", tags=["health"])
async def health_check() -> dict[str, str]:
    from datetime import datetime, timezone
    return {
        "status": "ok",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "service": "testing-sonnet-open-router-connection-python",
    }


if __name__ == "__main__":
    from src.infrastructure.config.settings import get_settings

    settings = get_settings()
    uvicorn.run(
        "src.interfaces.python_api.main:app",
        host=settings.python_api_host,
        port=settings.python_api_port,
        reload=True,
    )
