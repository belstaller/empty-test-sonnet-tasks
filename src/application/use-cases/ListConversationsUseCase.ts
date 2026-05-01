/**
 * Use Case: ListConversations
 *
 * Returns all conversations, most recently updated first.
 *
 * Layer: application
 */

import type { IConversationRepository } from "@/domain/repositories/IConversationRepository";
import type { ConversationDto } from "../dtos/ConversationDto";
import { ConversationMapper } from "../mappers/ConversationMapper";

export interface ListConversationsInputDto {
  /** Optional — placeholder for future pagination. */
  limit?: number;
}

export class ListConversationsUseCase {
  constructor(
    private readonly conversationRepository: IConversationRepository,
  ) {}

  async execute(_dto: ListConversationsInputDto = {}): Promise<ConversationDto[]> {
    const conversations = await this.conversationRepository.findAll();
    return conversations.map(ConversationMapper.conversationToDto);
  }
}
