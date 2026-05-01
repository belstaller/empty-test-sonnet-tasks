/**
 * API Route: GET /api/conversations/[id]
 * Retrieves a single conversation by id.
 *
 * Layer: interfaces — thin handler, delegates to use case.
 */

import { NextResponse } from "next/server";
import { makeGetConversationUseCase } from "@/infrastructure/container";
import { ConversationNotFoundException } from "@/domain/exceptions/DomainException";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    const useCase = makeGetConversationUseCase();
    const conversation = await useCase.execute({ conversationId: id });

    return NextResponse.json({ data: conversation });
  } catch (error: unknown) {
    if (error instanceof ConversationNotFoundException) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    console.error("[GET /api/conversations/[id]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
