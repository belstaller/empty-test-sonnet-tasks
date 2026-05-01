/**
 * Value Object: ModelId
 *
 * Represents the identifier of a language model (e.g. "anthropic/claude-3-5-sonnet").
 * Immutable and equality-by-value.
 *
 * Layer: domain — NO external imports allowed.
 */

const VALID_MODEL_PATTERN = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._:-]+$/;

export class ModelId {
  private readonly _value: string;

  constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error("ModelId must not be empty.");
    }
    const trimmed = value.trim();
    if (!VALID_MODEL_PATTERN.test(trimmed)) {
      throw new Error(
        `ModelId "${trimmed}" is invalid. Expected format: "provider/model-name".`,
      );
    }
    this._value = trimmed;
  }

  get value(): string {
    return this._value;
  }

  get provider(): string {
    return this._value.split("/")[0];
  }

  get modelName(): string {
    return this._value.split("/").slice(1).join("/");
  }

  equals(other: ModelId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }

  /** Convenience factory for the default Sonnet model. */
  static defaultSonnet(): ModelId {
    return new ModelId("anthropic/claude-3-5-sonnet");
  }
}
