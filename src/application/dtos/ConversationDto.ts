/**
 * DTOs: Conversation & Message
 *
 * Plain data contracts that cross the application boundary.
 * Never expose raw domain entities outside the application layer.
 *
 * Layer: application
 */

export interface MessageDto {
  id: string;
  conversationId: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string; // ISO-8601
}

export interface ConversationDto {
  id: string;
  title: string;
  modelId: string;
  messages: MessageDto[];
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}

// ---- Input DTOs (request shapes) ----

export interface CreateConversationInputDto {
  title: string;
  modelId?: string; // defaults to "anthropic/claude-3-5-sonnet"
  systemPrompt?: string;
}

export interface SendMessageInputDto {
  conversationId: string;
  content: string;
}

export interface GetConversationInputDto {
  conversationId: string;
}

// ---- Output DTOs (response shapes) ----

export interface SendMessageOutputDto {
  userMessage: MessageDto;
  assistantMessage: MessageDto;
  conversation: ConversationDto;
}
