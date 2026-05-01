/**
 * Infrastructure: OpenRouterLlmClient
 *
 * Implements ILlmClient using the OpenAI-compatible OpenRouter API.
 * Uses the `openai` npm package pointed at the OpenRouter base URL.
 *
 * Layer: infrastructure — third-party imports (openai) are allowed here.
 */

import OpenAI from "openai";
import type { ILlmClient, LlmCompletionRequest, LlmCompletionResponse } from "@/application/ports/ILlmClient";

export interface OpenRouterConfig {
  apiKey: string;
  baseUrl?: string;
  /** Optional site URL forwarded as X-Title header (required by OpenRouter). */
  siteUrl?: string;
  /** Optional site name forwarded as HTTP-Referer header. */
  siteName?: string;
}

export class OpenRouterLlmClient implements ILlmClient {
  private readonly client: OpenAI;

  constructor(config: OpenRouterConfig) {
    if (!config.apiKey) {
      throw new Error(
        "OpenRouterLlmClient: apiKey is required. Set OPENROUTER_API_KEY.",
      );
    }

    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseUrl ?? "https://openrouter.ai/api/v1",
      defaultHeaders: {
        ...(config.siteUrl ? { "HTTP-Referer": config.siteUrl } : {}),
        ...(config.siteName ? { "X-Title": config.siteName } : {}),
      },
    });
  }

  async complete(request: LlmCompletionRequest): Promise<LlmCompletionResponse> {
    try {
      const response = await this.client.chat.completions.create({
        model: request.modelId,
        messages: request.messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        max_tokens: request.maxTokens ?? 4096,
        temperature: request.temperature ?? 0.7,
      });

      const choice = response.choices[0];
      if (!choice || !choice.message?.content) {
        throw new Error("OpenRouter returned an empty response.");
      }

      return {
        content: choice.message.content,
        modelId: response.model,
        usage: response.usage
          ? {
              promptTokens: response.usage.prompt_tokens,
              completionTokens: response.usage.completion_tokens,
              totalTokens: response.usage.total_tokens,
            }
          : undefined,
      };
    } catch (error: unknown) {
      // Re-throw as a generic error so callers don't depend on OpenAI types
      if (error instanceof Error) {
        throw new Error(`LLM request failed: ${error.message}`);
      }
      throw new Error("LLM request failed: unknown error.");
    }
  }
}
