# testing sonnet open router connection

A production-ready full-stack application built with **Next.js** (TypeScript frontend/API) and **Python** (backend services), structured following **Clean Architecture** principles.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Clean Architecture Layers](#clean-architecture-layers)
- [Environment Variables](#environment-variables)
- [Development Workflow](#development-workflow)
- [Linting & Formatting](#linting--formatting)

---

## Project Overview

This project tests and demonstrates a connection to the Sonnet model via the OpenRouter API gateway. It exposes a Next.js web interface and API routes, with a Python backend service handling LLM communication and business logic — all wired together through Clean Architecture layers that enforce strict dependency rules.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | Next.js 14 (App Router, TypeScript)     |
| API Routes | Next.js Route Handlers                  |
| Backend    | Python 3.11+                            |
| LLM        | Claude Sonnet via OpenRouter API        |
| Styling    | Tailwind CSS                            |
| Linting    | ESLint, Prettier (JS/TS) · Ruff (Python)|
| Testing    | Jest (TS) · Pytest (Python)             |

---

## Getting Started

### Prerequisites

- Node.js >= 18
- Python >= 3.11
- npm or yarn
- pip or uv

### 1. Install JavaScript dependencies

```bash
npm install
```

### 2. Install Python dependencies

```bash
pip install -r requirements.txt
# or, using uv:
uv pip install -r requirements.txt
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in your secrets (see [Environment Variables](#environment-variables)).

### 4. Run the development server

```bash
# Next.js dev server (port 3000)
npm run dev

# Python API server (port 8000) — in a separate terminal
python src/interfaces/python_api/main.py
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
.
├── src/
│   ├── domain/                  # Entities, Value Objects, Repository Interfaces
│   │   ├── entities/
│   │   ├── value-objects/
│   │   ├── repositories/
│   │   └── services/
│   ├── application/             # Use Cases, DTOs, Application Services
│   │   ├── use-cases/
│   │   ├── dtos/
│   │   └── ports/
│   ├── infrastructure/          # DB, HTTP & LLM clients, external adapters
│   │   ├── llm/
│   │   ├── http/
│   │   └── repositories/
│   └── interfaces/              # Next.js routes, controllers, Python entry points
│       ├── controllers/
│       ├── python_api/
│       └── nextjs/
│           └── app/
├── public/
├── tests/
│   ├── unit/
│   └── integration/
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
├── pyproject.toml
├── requirements.txt
└── .env.example
```

---

## Clean Architecture Layers

Clean Architecture enforces a **dependency rule**: source code dependencies point **inward only**.

```
interfaces  →  application  →  domain
infrastructure  →  application  →  domain
```

### `src/domain/` — The Core

The heart of the application. Contains all business rules with **zero** knowledge of the outside world.

- **Entities** — objects with identity and lifecycle (`Conversation`, `Message`)
- **Value Objects** — immutable, compared by value (`ModelId`, `PromptText`)
- **Repository Interfaces** — describe *what* data operations are needed, not *how*
- **Domain Services** — logic that spans multiple entities
- ❌ No third-party imports, no HTTP types, no environment variables

### `src/application/` — Orchestration

Knows *what* to do, delegates *how* to infrastructure via interfaces.

- **Use Cases** — single-responsibility classes with an `execute(dto)` method
- **DTOs** — plain data contracts for use case input/output
- **Ports** — interfaces for LLM clients, email senders, etc.
- ❌ No ORM, no HTTP client, no LLM SDK

### `src/infrastructure/` — All I/O

Implements interfaces from domain/application. All side-effects live here.

- **LLM Clients** — wraps OpenRouter / Anthropic SDK
- **Repository Implementations** — maps storage rows ↔ domain entities
- **HTTP Clients** — external API adapters
- ❌ No business logic, no direct `interfaces/` imports

### `src/interfaces/` — Entry Points

Translates external input into use case calls and formats results for output.

- **Next.js Route Handlers** — thin API routes
- **React Components / Pages** — UI built on use case output (DTOs)
- **Python FastAPI Controllers** — HTTP entry points for the Python backend
- **CLI Commands** — script entry points
- ❌ No business logic, no direct repo calls, no raw domain entities

---

## Environment Variables

| Variable                   | Description                          | Required |
|----------------------------|--------------------------------------|----------|
| `OPENROUTER_API_KEY`        | Your OpenRouter API key              | ✅       |
| `OPENROUTER_BASE_URL`       | OpenRouter base URL                  | ✅       |
| `OPENROUTER_MODEL`          | Model string (e.g. `anthropic/claude-3-5-sonnet`) | ✅ |
| `NEXT_PUBLIC_APP_NAME`      | Displayed app name in the UI         | optional |
| `PYTHON_API_URL`            | URL of the Python backend (Next.js uses this) | optional |

---

## Development Workflow

```bash
# Type-check TypeScript
npm run type-check

# Run JS/TS tests
npm test

# Run Python tests
pytest

# Lint everything
npm run lint
ruff check src/
```

---

## Linting & Formatting

| Tool       | Config file          | Scope      |
|------------|----------------------|------------|
| ESLint     | `eslint.config.mjs`  | TypeScript |
| Prettier   | `.prettierrc`        | TypeScript |
| Ruff       | `pyproject.toml`     | Python     |
| MyPy       | `pyproject.toml`     | Python     |
