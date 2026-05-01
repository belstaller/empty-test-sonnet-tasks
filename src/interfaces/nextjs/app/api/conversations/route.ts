/**
 * API Route: POST /api/conversations
 * Creates a new conversation.
 *
 * Layer: interfaces — thin handler, delegates to use case.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import {
  makeCreateConversationUseCase,
} from "@/infrastructure/container";

const bodySchema = z.object({
  title: z.string().min(1).max(200),
  modelId: z.string().optional(),
  systemPrompt: z.string().max(4000).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = bodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request body", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const useCase = makeCreateConversationUseCase();
    const conversation = await useCase.execute(parsed.data);

    return NextResponse.json({ data: conversation }, { status: 201 });
  } catch (error: unknown) {
    console.error("[POST /api/conversations]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const { makeListConversationsUseCase } = await import(
      "@/infrastructure/container"
    );
    const useCase = makeListConversationsUseCase();
    const conversations = await useCase.execute({});
    return NextResponse.json({ data: conversations });
  } catch (error: unknown) {
    console.error("[GET /api/conversations]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
