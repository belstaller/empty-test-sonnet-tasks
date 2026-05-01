/**
 * Use Case: CreateConversation
 *
 * Creates a new Conversation aggregate and persists it.
 *
 * Layer: application
 */

import { Conversation } from "@/domain/entities/Conversation";
import { Message } from "@/domain/entities/Message";
import { ModelId } from "@/domain/value-objects/ModelId";
import type { IConversationRepository } from "@/domain/repositories/IConversationRepository";
import type { IIdGenerator } from "../ports/IIdGenerator";
import type {
  CreateConversationInputDto,
  ConversationDto,
} from "../dtos/ConversationDto";
import { ConversationMapper } from "../mappers/ConversationMapper";

export class CreateConversationUseCase {
  constructor(
    private readonly conversationRepository: IConversationRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(dto: CreateConversationInputDto): Promise<ConversationDto> {
    const modelId = dto.modelId
      ? new ModelId(dto.modelId)
      : ModelId.defaultSonnet();

    const conversationId = this.idGenerator.generate();
    const now = new Date();

    const messages: Message[] = [];

    // Optionally seed with a system prompt
    if (dto.systemPrompt && dto.systemPrompt.trim().length > 0) {
      const systemMessage = new Message({
        id: this.idGenerator.generate(),
        conversationId,
        role: "system",
        content: dto.systemPrompt.trim(),
        createdAt: now,
      });
      messages.push(systemMessage);
    }

    const conversation = new Conversation({
      id: conversationId,
      title: dto.title,
      modelId,
      messages,
      createdAt: now,
      updatedAt: now,
    });

    await this.conversationRepository.save(conversation);

    return ConversationMapper.conversationToDto(conversation);
  }
}
