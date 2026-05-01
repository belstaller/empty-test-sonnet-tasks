/**
 * Repository Interface: IConversationRepository
 *
 * Defines the contract for persisting and retrieving Conversation aggregates.
 * The domain describes WHAT is needed; infrastructure decides HOW.
 *
 * Layer: domain — NO external imports allowed.
 */

import type { Conversation } from "../entities/Conversation";

export interface IConversationRepository {
  /** Persist a new or updated Conversation. */
  save(conversation: Conversation): Promise<void>;

  /** Find a Conversation by its id. Returns null if not found. */
  findById(id: string): Promise<Conversation | null>;

  /** Return all Conversations, most recently updated first. */
  findAll(): Promise<Conversation[]>;

  /** Remove a Conversation and all its Messages. */
  delete(id: string): Promise<void>;
}
