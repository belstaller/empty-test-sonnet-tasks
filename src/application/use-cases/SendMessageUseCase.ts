/**
 * Use Case: SendMessage
 *
 * Core use case — appends the user's message, calls the LLM via a port,
 * appends the assistant's reply, and persists the updated Conversation.
 *
 * Layer: application
 */

import { Message } from "@/domain/entities/Message";
import { PromptText } from "@/domain/value-objects/PromptText";
import { ConversationNotFoundException } from "@/domain/exceptions/DomainException";
import { ConversationContextService } from "@/domain/services/ConversationContextService";
import type { IConversationRepository } from "@/domain/repositories/IConversationRepository";
import type { ILlmClient } from "../ports/ILlmClient";
import type { IIdGenerator } from "../ports/IIdGenerator";
import type {
  SendMessageInputDto,
  SendMessageOutputDto,
} from "../dtos/ConversationDto";
import { ConversationMapper } from "../mappers/ConversationMapper";

export class SendMessageUseCase {
  private readonly contextService: ConversationContextService;

  constructor(
    private readonly conversationRepository: IConversationRepository,
    private readonly llmClient: ILlmClient,
    private readonly idGenerator: IIdGenerator,
    maxContextMessages = 20,
  ) {
    this.contextService = new ConversationContextService(maxContextMessages);
  }

  async execute(dto: SendMessageInputDto): Promise<SendMessageOutputDto> {
    // 1. Validate the prompt using the domain value object
    const promptText = new PromptText(dto.content);

    // 2. Load the conversation (throws if not found)
    const conversation = await this.conversationRepository.findById(
      dto.conversationId,
    );
    if (!conversation) {
      throw new ConversationNotFoundException(dto.conversationId);
    }

    const now = new Date();

    // 3. Append the user message to the conversation
    const userMessage = new Message({
      id: this.idGenerator.generate(),
      conversationId: conversation.id,
      role: "user",
      content: promptText.value,
      createdAt: now,
    });
    conversation.addMessage(userMessage);

    // 4. Build the LLM context window via the domain service
    const contextMessages = this.contextService.buildContext(conversation);

    // 5. Call the LLM through the port (infrastructure knows nothing of this)
    const llmResponse = await this.llmClient.complete({
      modelId: conversation.modelId.value,
      messages: contextMessages,
      maxTokens: 4096,
      temperature: 0.7,
    });

    // 6. Append the assistant reply
    const assistantMessage = new Message({
      id: this.idGenerator.generate(),
      conversationId: conversation.id,
      role: "assistant",
      content: llmResponse.content,
      createdAt: new Date(),
    });
    conversation.addMessage(assistantMessage);

    // 7. Persist the updated conversation
    await this.conversationRepository.save(conversation);

    // 8. Return DTOs — never raw entities
    return {
      userMessage: ConversationMapper.messageToDto(userMessage),
      assistantMessage: ConversationMapper.messageToDto(assistantMessage),
      conversation: ConversationMapper.conversationToDto(conversation),
    };
  }
}
