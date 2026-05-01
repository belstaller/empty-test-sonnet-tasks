/**
 * Value Object: PromptText
 *
 * Represents validated, trimmed user-supplied text sent to the LLM.
 * Enforces character limits at the domain boundary.
 *
 * Layer: domain — NO external imports allowed.
 */

const MIN_LENGTH = 1;
const MAX_LENGTH = 32_000;

export class PromptText {
  private readonly _value: string;

  constructor(value: string) {
    if (typeof value !== "string") {
      throw new Error("PromptText must be a string.");
    }
    const trimmed = value.trim();
    if (trimmed.length < MIN_LENGTH) {
      throw new Error("PromptText must not be empty.");
    }
    if (trimmed.length > MAX_LENGTH) {
      throw new Error(
        `PromptText exceeds maximum length of ${MAX_LENGTH} characters (got ${trimmed.length}).`,
      );
    }
    this._value = trimmed;
  }

  get value(): string {
    return this._value;
  }

  get length(): number {
    return this._value.length;
  }

  equals(other: PromptText): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
