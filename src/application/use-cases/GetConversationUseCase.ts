/**
 * Use Case: GetConversation
 *
 * Retrieves a single Conversation by id and returns a DTO.
 *
 * Layer: application
 */

import { ConversationNotFoundException } from "@/domain/exceptions/DomainException";
import type { IConversationRepository } from "@/domain/repositories/IConversationRepository";
import type { GetConversationInputDto, ConversationDto } from "../dtos/ConversationDto";
import { ConversationMapper } from "../mappers/ConversationMapper";

export class GetConversationUseCase {
  constructor(
    private readonly conversationRepository: IConversationRepository,
  ) {}

  async execute(dto: GetConversationInputDto): Promise<ConversationDto> {
    const conversation = await this.conversationRepository.findById(
      dto.conversationId,
    );

    if (!conversation) {
      throw new ConversationNotFoundException(dto.conversationId);
    }

    return ConversationMapper.conversationToDto(conversation);
  }
}
