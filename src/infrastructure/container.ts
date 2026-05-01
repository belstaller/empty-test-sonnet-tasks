/**
 * Infrastructure: Dependency Injection Container
 *
 * Wires together infrastructure implementations with use cases.
 * This is the only place where concrete classes are instantiated.
 * Route handlers import from here — not from individual infra files.
 *
 * Layer: infrastructure
 */

import { InMemoryConversationRepository } from "./repositories/InMemoryConversationRepository";
import { OpenRouterLlmClient } from "./llm/OpenRouterLlmClient";
import { UuidIdGenerator } from "./id/UuidIdGenerator";
import { env } from "./config/env";

import { CreateConversationUseCase } from "@/application/use-cases/CreateConversationUseCase";
import { SendMessageUseCase } from "@/application/use-cases/SendMessageUseCase";
import { GetConversationUseCase } from "@/application/use-cases/GetConversationUseCase";
import { ListConversationsUseCase } from "@/application/use-cases/ListConversationsUseCase";

// ---- Shared singletons ----
// In a real app these would be module-level singletons backed by a DB.
// For Next.js dev (hot-reload), we attach them to globalThis to survive HMR.

declare global {
  // eslint-disable-next-line no-var
  var __conversationRepo: InMemoryConversationRepository | undefined;
}

const conversationRepository =
  globalThis.__conversationRepo ??
  (globalThis.__conversationRepo = new InMemoryConversationRepository());

const idGenerator = new UuidIdGenerator();

function makeLlmClient(): OpenRouterLlmClient {
  return new OpenRouterLlmClient({
    apiKey: env.openRouter.apiKey(),
    baseUrl: env.openRouter.baseUrl(),
    siteUrl: "http://localhost:3000",
    siteName: env.app.name(),
  });
}

// ---- Use case factories ----
// Recreated per-request to avoid stale closure issues.

export function makeCreateConversationUseCase(): CreateConversationUseCase {
  return new CreateConversationUseCase(conversationRepository, idGenerator);
}

export function makeSendMessageUseCase(): SendMessageUseCase {
  return new SendMessageUseCase(
    conversationRepository,
    makeLlmClient(),
    idGenerator,
  );
}

export function makeGetConversationUseCase(): GetConversationUseCase {
  return new GetConversationUseCase(conversationRepository);
}

export function makeListConversationsUseCase(): ListConversationsUseCase {
  return new ListConversationsUseCase(conversationRepository);
}
