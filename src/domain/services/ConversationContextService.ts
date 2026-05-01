/**
 * Domain Service: ConversationContextService
 *
 * Encapsulates logic that spans multiple domain objects:
 * building the context window that will be sent to the LLM.
 *
 * This logic doesn't belong on a single entity because it requires
 * reasoning about the whole message list and a configurable window size.
 *
 * Layer: domain — NO external imports allowed.
 */

import type { Message } from "../entities/Message";
import type { Conversation } from "../entities/Conversation";

export interface ContextMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export class ConversationContextService {
  private readonly maxContextMessages: number;

  constructor(maxContextMessages = 20) {
    if (maxContextMessages < 1) {
      throw new Error("maxContextMessages must be at least 1.");
    }
    this.maxContextMessages = maxContextMessages;
  }

  /**
   * Builds the ordered list of messages to include in the next LLM call.
   * Respects context-window limits while always preserving the system prompt.
   */
  buildContext(conversation: Conversation, systemPrompt?: string): ContextMessage[] {
    const allMessages = conversation.messages as Message[];

    // Separate system messages from conversational turns
    const systemMessages = allMessages.filter((m) => m.role === "system");
    const turnMessages = allMessages.filter((m) => m.role !== "system");

    // Keep the most recent turns within the window
    const recentTurns = turnMessages.slice(-this.maxContextMessages);

    const context: ContextMessage[] = [];

    // Inject a configured system prompt first (overrides stored system messages)
    if (systemPrompt) {
      context.push({ role: "system", content: systemPrompt });
    } else if (systemMessages.length > 0) {
      // Use the last system message if no override is provided
      const lastSystem = systemMessages[systemMessages.length - 1];
      context.push({ role: "system", content: lastSystem.content });
    }

    // Append the windowed conversational turns
    for (const msg of recentTurns) {
      context.push({ role: msg.role as "user" | "assistant", content: msg.content });
    }

    return context;
  }
}
