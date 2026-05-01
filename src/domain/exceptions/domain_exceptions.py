"""
Domain Exceptions (Python)

Typed error hierarchy for domain violations.
Layer: domain — zero third-party imports.
"""

from __future__ import annotations


class DomainException(Exception):
    """Base class for all domain exceptions."""


class ConversationNotFoundException(DomainException):
    def __init__(self, conversation_id: str) -> None:
        super().__init__(f'Conversation with id "{conversation_id}" was not found.')


class InvalidModelIdException(DomainException):
    def __init__(self, value: str) -> None:
        super().__init__(
            f'"{value}" is not a valid model identifier. '
            'Expected format: "provider/model-name".'
        )
