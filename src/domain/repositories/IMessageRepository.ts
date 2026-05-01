/**
 * Repository Interface: IMessageRepository
 *
 * Defines the contract for persisting and retrieving Message entities.
 *
 * Layer: domain — NO external imports allowed.
 */

import type { Message } from "../entities/Message";

export interface IMessageRepository {
  /** Persist a single Message. */
  save(message: Message): Promise<void>;

  /** Return all messages belonging to a Conversation, ordered by createdAt ASC. */
  findByConversationId(conversationId: string): Promise<Message[]>;

  /** Find a single Message by id. Returns null if not found. */
  findById(id: string): Promise<Message | null>;
}
