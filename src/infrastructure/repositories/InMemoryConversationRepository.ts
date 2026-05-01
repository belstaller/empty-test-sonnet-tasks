/**
 * Infrastructure: InMemoryConversationRepository
 *
 * In-memory implementation of IConversationRepository.
 * Perfect for development and tests; swap for a DB-backed version in production.
 *
 * Layer: infrastructure — may use third-party libs; must NOT import from interfaces.
 */

import type { IConversationRepository } from "@/domain/repositories/IConversationRepository";
import { Conversation } from "@/domain/entities/Conversation";
import { Message } from "@/domain/entities/Message";
import { ModelId } from "@/domain/value-objects/ModelId";
import type { MessageRole } from "@/domain/entities/Message";

export class InMemoryConversationRepository implements IConversationRepository {
  private readonly store = new Map<string, ReturnType<Conversation["toSnapshot"]>>();

  async save(conversation: Conversation): Promise<void> {
    this.store.set(conversation.id, conversation.toSnapshot());
  }

  async findById(id: string): Promise<Conversation | null> {
    const snapshot = this.store.get(id);
    if (!snapshot) return null;
    return this.rehydrate(snapshot);
  }

  async findAll(): Promise<Conversation[]> {
    const snapshots = Array.from(this.store.values());
    const conversations = snapshots.map((s) => this.rehydrate(s));
    // Sort by updatedAt DESC
    return conversations.sort(
      (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime(),
    );
  }

  async delete(id: string): Promise<void> {
    this.store.delete(id);
  }

  // ---- private helpers ----

  private rehydrate(
    snapshot: ReturnType<Conversation["toSnapshot"]>,
  ): Conversation {
    const messages = snapshot.messages.map(
      (m) =>
        new Message({
          id: m.id,
          conversationId: m.conversationId,
          role: m.role as MessageRole,
          content: m.content,
          createdAt: new Date(m.createdAt),
        }),
    );

    return new Conversation({
      id: snapshot.id,
      title: snapshot.title,
      modelId: new ModelId(snapshot.modelId.value),
      messages,
      createdAt: new Date(snapshot.createdAt),
      updatedAt: new Date(snapshot.updatedAt),
    });
  }
}
