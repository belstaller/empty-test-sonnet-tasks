/**
 * API Route: POST /api/conversations/[id]/messages
 * Sends a user message and returns the assistant reply.
 *
 * Layer: interfaces — thin handler, delegates to use case.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { makeSendMessageUseCase } from "@/infrastructure/container";
import { ConversationNotFoundException } from "@/domain/exceptions/DomainException";

const bodySchema = z.object({
  content: z.string().min(1).max(32000),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = bodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request body", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const useCase = makeSendMessageUseCase();
    const result = await useCase.execute({
      conversationId: id,
      content: parsed.data.content,
    });

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof ConversationNotFoundException) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof Error && error.message.startsWith("LLM request failed")) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    console.error("[POST /api/conversations/[id]/messages]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
