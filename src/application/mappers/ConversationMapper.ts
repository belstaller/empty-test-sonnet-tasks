/**
 * Mapper: ConversationMapper
 *
 * Converts domain entities ↔ DTOs.
 * Lives in application because it bridges domain and external contracts.
 *
 * Layer: application
 */

import type { Conversation } from "@/domain/entities/Conversation";
import type { Message } from "@/domain/entities/Message";
import type { ConversationDto, MessageDto } from "../dtos/ConversationDto";

export class ConversationMapper {
  static messageToDto(message: Message): MessageDto {
    return {
      id: message.id,
      conversationId: message.conversationId,
      role: message.role,
      content: message.content,
      createdAt: message.createdAt.toISOString(),
    };
  }

  static conversationToDto(conversation: Conversation): ConversationDto {
    return {
      id: conversation.id,
      title: conversation.title,
      modelId: conversation.modelId.value,
      messages: (conversation.messages as Message[]).map(
        ConversationMapper.messageToDto,
      ),
      createdAt: conversation.createdAt.toISOString(),
      updatedAt: conversation.updatedAt.toISOString(),
    };
  }
}
