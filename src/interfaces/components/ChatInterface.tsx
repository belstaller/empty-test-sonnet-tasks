"use client";

/**
 * Component: ChatInterface
 *
 * Full-page chat UI. Calls Next.js API routes only — no direct use case
 * or repository imports. Business logic lives in the application layer.
 *
 * Layer: interfaces
 */

import { useState, useRef, useEffect, useCallback } from "react";
import type { ConversationDto, MessageDto } from "@/application/dtos/ConversationDto";

interface SendMessageResponse {
  data: {
    userMessage: MessageDto;
    assistantMessage: MessageDto;
    conversation: ConversationDto;
  };
}

interface CreateConversationResponse {
  data: ConversationDto;
}

export function ChatInterface() {
  const [conversation, setConversation] = useState<ConversationDto | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages]);

  const createConversation = useCallback(async () => {
    setIsCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "New Chat",
          systemPrompt:
            "You are a helpful, concise assistant. Respond clearly and accurately.",
        }),
      });
      if (!res.ok) throw new Error(`Failed to create conversation: ${res.status}`);
      const json: CreateConversationResponse = await res.json();
      setConversation(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsCreating(false);
    }
  }, []);

  const sendMessage = useCallback(async () => {
    if (!input.trim() || loading) return;

    if (!conversation) {
      await createConversation();
      return;
    }

    setLoading(true);
    setError(null);
    const content = input.trim();
    setInput("");

    try {
      const res = await fetch(`/api/conversations/${conversation.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error((errBody as { error?: string }).error ?? `HTTP ${res.status}`);
      }
      const json: SendMessageResponse = await res.json();
      setConversation(json.data.conversation);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [input, loading, conversation, createConversation]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  const visibleMessages =
    conversation?.messages.filter((m) => m.role !== "system") ?? [];

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-180px)]">
      {/* Conversation area */}
      <div className="flex-1 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 flex flex-col gap-4">
        {visibleMessages.length === 0 && !loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 dark:text-gray-500 gap-3">
            <span className="text-5xl">💬</span>
            <p className="text-lg font-medium">Start a conversation</p>
            <p className="text-sm">
              Type a message below and press Enter to chat with Claude Sonnet.
            </p>
          </div>
        )}

        {visibleMessages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-sm flex-shrink-0">
              🤖
            </div>
            <div className="flex gap-1 pt-3">
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Error banner */}
      {error && (
        <div className="px-4 py-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Input area */}
      <div className="flex gap-2 items-end">
        <textarea
          className="flex-1 resize-none rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          placeholder="Message Claude Sonnet… (Enter to send, Shift+Enter for new line)"
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading || isCreating}
        />
        <button
          onClick={() => void sendMessage()}
          disabled={!input.trim() || loading || isCreating}
          className="px-5 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
        >
          {loading ? "…" : "Send"}
        </button>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: MessageDto }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${
          isUser
            ? "bg-blue-600 text-white"
            : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
        }`}
      >
        {isUser ? "You" : "🤖"}
      </div>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
          isUser
            ? "bg-blue-600 text-white rounded-tr-sm"
            : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-tl-sm"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}
