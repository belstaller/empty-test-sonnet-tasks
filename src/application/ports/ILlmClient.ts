/**
 * Port Interface: ILlmClient
 *
 * The application layer defines WHAT it needs from an LLM.
 * Infrastructure implements the actual SDK call.
 *
 * Layer: application
 */

export interface LlmMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface LlmCompletionRequest {
  modelId: string;
  messages: LlmMessage[];
  /** Maximum tokens in the completion. */
  maxTokens?: number;
  /** Sampling temperature 0-1. */
  temperature?: number;
}

export interface LlmCompletionResponse {
  content: string;
  modelId: string;
  /** Approximate token usage if available. */
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface ILlmClient {
  complete(request: LlmCompletionRequest): Promise<LlmCompletionResponse>;
}
