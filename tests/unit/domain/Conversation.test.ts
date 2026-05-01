/**
 * Unit tests: Conversation entity (TypeScript)
 */

import { Conversation } from "@/domain/entities/Conversation";
import { Message } from "@/domain/entities/Message";
import { ModelId } from "@/domain/value-objects/ModelId";

function makeConversation(overrides: Partial<ConstructorParameters<typeof Conversation>[0]> = {}) {
  return new Conversation({
    id: "conv-1",
    title: "Test Chat",
    modelId: ModelId.defaultSonnet(),
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });
}

function makeMessage(conversationId = "conv-1") {
  return new Message({
    id: "msg-1",
    conversationId,
    role: "user",
    content: "Hello!",
    createdAt: new Date(),
  });
}

describe("Conversation", () => {
  it("creates a valid conversation", () => {
    const convo = makeConversation();
    expect(convo.title).toBe("Test Chat");
    expect(convo.messages).toHaveLength(0);
  });

  it("throws on empty title", () => {
    expect(() => makeConversation({ title: "  " })).toThrow("title must not be empty");
  });

  it("addMessage appends a message", () => {
    const convo = makeConversation();
    convo.addMessage(makeMessage("conv-1"));
    expect(convo.messages).toHaveLength(1);
  });

  it("addMessage throws when conversationId mismatch", () => {
    const convo = makeConversation();
    expect(() => convo.addMessage(makeMessage("other-conv"))).toThrow("does not match");
  });

  it("rename updates the title", () => {
    const convo = makeConversation();
    convo.rename("New Title");
    expect(convo.title).toBe("New Title");
  });

  it("lastMessages returns the last N messages", () => {
    const convo = makeConversation();
    for (let i = 0; i < 5; i++) {
      convo.addMessage(
        new Message({ id: `msg-${i}`, conversationId: "conv-1", role: "user", content: `msg ${i}`, createdAt: new Date() }),
      );
    }
    expect(convo.lastMessages(2)).toHaveLength(2);
  });
});
