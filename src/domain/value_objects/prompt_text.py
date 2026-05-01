"""
Value Object: PromptText (Python)

Validated, trimmed user-supplied text.
Layer: domain — zero third-party imports.
"""

from __future__ import annotations

_MIN_LENGTH = 1
_MAX_LENGTH = 32_000


class PromptText:
    """Immutable value object; equality by value."""

    __slots__ = ("_value",)

    def __init__(self, value: str) -> None:
        if not isinstance(value, str):
            raise TypeError("PromptText must be a string.")
        trimmed = value.strip()
        if len(trimmed) < _MIN_LENGTH:
            raise ValueError("PromptText must not be empty.")
        if len(trimmed) > _MAX_LENGTH:
            raise ValueError(
                f"PromptText exceeds maximum length of {_MAX_LENGTH} characters "
                f"(got {len(trimmed)})."
            )
        self._value = trimmed

    @property
    def value(self) -> str:
        return self._value

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, PromptText):
            return NotImplemented
        return self._value == other._value

    def __hash__(self) -> int:
        return hash(self._value)

    def __repr__(self) -> str:
        return f"PromptText({self._value!r})"

    def __str__(self) -> str:
        return self._value
