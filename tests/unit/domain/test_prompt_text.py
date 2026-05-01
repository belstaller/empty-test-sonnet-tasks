"""Unit tests: PromptText value object (Python)."""

from __future__ import annotations

import pytest

from src.domain.value_objects.prompt_text import PromptText


class TestPromptText:
    def test_valid_prompt(self) -> None:
        p = PromptText("Hello world")
        assert p.value == "Hello world"

    def test_trims_whitespace(self) -> None:
        p = PromptText("  trimmed  ")
        assert p.value == "trimmed"

    def test_raises_on_empty(self) -> None:
        with pytest.raises(ValueError, match="must not be empty"):
            PromptText("   ")

    def test_raises_on_too_long(self) -> None:
        with pytest.raises(ValueError, match="exceeds maximum"):
            PromptText("x" * 32_001)

    def test_equality(self) -> None:
        assert PromptText("hello") == PromptText("hello")
        assert PromptText("hello") != PromptText("world")

    def test_str(self) -> None:
        assert str(PromptText("hi")) == "hi"
