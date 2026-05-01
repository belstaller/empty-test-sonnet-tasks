/**
 * Domain Exceptions
 *
 * Typed error hierarchy for domain violations.
 * The application layer catches these and maps them to appropriate responses.
 *
 * Layer: domain — NO external imports allowed.
 */

export class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainException";
  }
}

export class ConversationNotFoundException extends DomainException {
  constructor(id: string) {
    super(`Conversation with id "${id}" was not found.`);
    this.name = "ConversationNotFoundException";
  }
}

export class MessageNotFoundException extends DomainException {
  constructor(id: string) {
    super(`Message with id "${id}" was not found.`);
    this.name = "MessageNotFoundException";
  }
}

export class InvalidModelIdException extends DomainException {
  constructor(value: string) {
    super(`"${value}" is not a valid model identifier. Expected format: "provider/model-name".`);
    this.name = "InvalidModelIdException";
  }
}
