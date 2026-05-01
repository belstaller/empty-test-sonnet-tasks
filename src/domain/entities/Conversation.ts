/**
 * Domain Entity: Conversation
 *
 * Aggregate root that owns a list of Messages.
 * All mutation is routed through the entity's own methods so invariants
 * are always enforced in one place.
 *
 * Layer: domain — NO external imports allowed.
 */

import type { Message } from "./Message";
import type { ModelId } from "../value-objects/ModelId";

export interface ConversationProps {
  id: string;
  title: string;
  modelId: ModelId;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export class Conversation {
  readonly id: string;
  private _title: string;
  readonly modelId: ModelId;
  private _messages: Message[];
  readonly createdAt: Date;
  private _updatedAt: Date;

  constructor(props: ConversationProps) {
    if (!props.id || props.id.trim().length === 0) {
      throw new Error("Conversation id must not be empty.");
    }
    if (!props.title || props.title.trim().length === 0) {
      throw new Error("Conversation title must not be empty.");
    }

    this.id = props.id.trim();
    this._title = props.title.trim();
    this.modelId = props.modelId;
    this._messages = [...props.messages];
    this.createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  get title(): string {
    return this._title;
  }

  get messages(): readonly Message[] {
    return this._messages;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  /** Appends a message and marks the conversation as updated. */
  addMessage(message: Message): void {
    if (message.conversationId !== this.id) {
      throw new Error(
        `Message conversationId "${message.conversationId}" does not match Conversation id "${this.id}".`,
      );
    }
    this._messages = [...this._messages, message];
    this._updatedAt = new Date();
  }

  /** Returns the last N messages (useful for context window management). */
  lastMessages(n: number): readonly Message[] {
    if (n < 1) throw new Error("n must be at least 1.");
    return this._messages.slice(-n);
  }

  /** Renames the conversation. */
  rename(newTitle: string): void {
    if (!newTitle || newTitle.trim().length === 0) {
      throw new Error("Title must not be empty.");
    }
    this._title = newTitle.trim();
    this._updatedAt = new Date();
  }

  toSnapshot(): Omit<ConversationProps, "messages"> & { messages: ReturnType<Message["toSnapshot"]>[] } {
    return {
      id: this.id,
      title: this._title,
      modelId: this.modelId,
      messages: this._messages.map((m) => m.toSnapshot()),
      createdAt: this.createdAt,
      updatedAt: this._updatedAt,
    };
  }
}
