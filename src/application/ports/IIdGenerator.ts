/**
 * Port Interface: IIdGenerator
 *
 * Abstracts unique-id generation so the application layer
 * is not coupled to a specific UUID library.
 *
 * Layer: application
 */

export interface IIdGenerator {
  generate(): string;
}
