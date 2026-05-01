# ============================================================
#  Makefile — developer convenience targets
# ============================================================

.PHONY: dev dev-next dev-python install install-js install-py \
        lint lint-js lint-py format format-js format-py \
        type-check type-check-js type-check-py \
        test test-js test-py clean

# ---- Dev servers ----

dev: dev-next dev-python   ## Start both Next.js and Python servers concurrently

dev-next:                  ## Start Next.js dev server
	npm run dev

dev-python:                ## Start Python (FastAPI) dev server
	python src/interfaces/python_api/main.py

# ---- Installation ----

install: install-js install-py  ## Install all dependencies

install-js:
	npm install

install-py:
	pip install -r requirements.txt

# ---- Linting ----

lint: lint-js lint-py       ## Lint all sources

lint-js:
	npm run lint

lint-py:
	ruff check src/ tests/

# ---- Formatting ----

format: format-js format-py  ## Format all sources

format-js:
	npm run format

format-py:
	ruff format src/ tests/

# ---- Type checking ----

type-check: type-check-js type-check-py

type-check-js:
	npm run type-check

type-check-py:
	mypy src/

# ---- Tests ----

test: test-js test-py       ## Run all tests

test-js:
	npm test

test-py:
	pytest

# ---- Clean ----

clean:                      ## Remove build artefacts
	rm -rf .next/ out/ dist/ __pycache__ .pytest_cache .mypy_cache .ruff_cache
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
