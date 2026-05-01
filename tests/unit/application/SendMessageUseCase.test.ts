/**
 * Unit tests: SendMessageUseCase (TypeScript)
 *
 * Infrastructure dependencies are mocked so no real API calls are made.
 */

import { SendMessageUseCase } from "@/application/use-cases/SendMessageUseCase";
import { Conversation } from "@/domain/entities/Conversation";
import { ModelId } from "@/domain/value-objects/ModelId";
import { ConversationNotFoundException } from "@/domain/exceptions/DomainException";
import type { IConversationRepository } from "@/domain/repositories/IConversationRepository";
import type { ILlmClient } from "@/application/ports/ILlmClient";
import type { IIdGenerator } from "@/application/ports/IIdGenerator";

function makeConversation(id = "conv-1") {
  return new Conversation({
    id,
    title: "Test",
    modelId: ModelId.defaultSonnet(),
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

function makeRepo(conversation: Conversation | null = null): IConversationRepository {
  return {
    save: jest.fn().mockResolvedValue(undefined),
    findById: jest.fn().mockResolvedValue(conversation),
    findAll: jest.fn().mockResolvedValue([]),
    delete: jest.fn().mockResolvedValue(undefined),
  };
}

function makeLlm(content = "Hi from Claude!"): ILlmClient {
  return {
    complete: jest.fn().mockResolvedValue({
      content,
      modelId: "anthropic/claude-3-5-sonnet",
    }),
  };
}

function makeIdGen(): IIdGenerator {
  let count = 0;
  return { generate: () => `id-${++count}` };
}

describe("SendMessageUseCase", () => {
  it("returns user and assistant messages on success", async () => {
    const convo = makeConversation();
    const repo = makeRepo(convo);
    const llm = makeLlm("Hello, human!");
    const useCase = new SendMessageUseCase(repo, llm, makeIdGen());

    const result = await useCase.execute({
      conversationId: "conv-1",
      content: "Hey Claude",
    });

    expect(result.userMessage.content).toBe("Hey Claude");
    expect(result.assistantMessage.content).toBe("Hello, human!");
    expect(result.userMessage.role).toBe("user");
    expect(result.assistantMessage.role).toBe("assistant");
  });

  it("throws ConversationNotFoundException when conversation missing", async () => {
    const repo = makeRepo(null);
    const useCase = new SendMessageUseCase(repo, makeLlm(), makeIdGen());

    await expect(
      useCase.execute({ conversationId: "missing", content: "Hi" }),
    ).rejects.toThrow(ConversationNotFoundException);
  });

  it("calls repo.save after appending messages", async () => {
    const convo = makeConversation();
    const repo = makeRepo(convo);
    const useCase = new SendMessageUseCase(repo, makeLlm(), makeIdGen());

    await useCase.execute({ conversationId: "conv-1", content: "Test" });

    expect(repo.save).toHaveBeenCalledTimes(1);
  });

  it("passes the correct model id to the LLM", async () => {
    const convo = makeConversation();
    const repo = makeRepo(convo);
    const llm = makeLlm();
    const useCase = new SendMessageUseCase(repo, llm, makeIdGen());

    await useCase.execute({ conversationId: "conv-1", content: "Test" });

    expect(llm.complete).toHaveBeenCalledWith(
      expect.objectContaining({ modelId: "anthropic/claude-3-5-sonnet" }),
    );
  });
});
