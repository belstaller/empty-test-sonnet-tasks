/**
 * Domain Entity: Message
 *
 * Represents a single message within a Conversation.
 * Protects its own invariants — invalid state is impossible to construct.
 *
 * Layer: domain — NO external imports allowed.
 */

export type MessageRole = "user" | "assistant" | "system";

export interface MessageProps {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  createdAt: Date;
}

export class Message {
  readonly id: string;
  readonly conversationId: string;
  readonly role: MessageRole;
  readonly content: string;
  readonly createdAt: Date;

  constructor(props: MessageProps) {
    if (!props.id || props.id.trim().length === 0) {
      throw new Error("Message id must not be empty.");
    }
    if (!props.conversationId || props.conversationId.trim().length === 0) {
      throw new Error("Message conversationId must not be empty.");
    }
    if (!["user", "assistant", "system"].includes(props.role)) {
      throw new Error(`Invalid message role: "${props.role}".`);
    }
    if (!props.content || props.content.trim().length === 0) {
      throw new Error("Message content must not be empty.");
    }

    this.id = props.id.trim();
    this.conversationId = props.conversationId.trim();
    this.role = props.role;
    this.content = props.content;
    this.createdAt = props.createdAt;
  }

  /** Returns a plain representation safe to pass across layer boundaries. */
  toSnapshot(): MessageProps {
    return {
      id: this.id,
      conversationId: this.conversationId,
      role: this.role,
      content: this.content,
      createdAt: this.createdAt,
    };
  }
}
