/**
 * Page: Chat
 *
 * Chat interface — thin page that delegates all state and logic
 * to the ChatInterface client component.
 *
 * Layer: interfaces
 */

import { ChatInterface } from "@/interfaces/components/ChatInterface";

export default function ChatPage() {
  return <ChatInterface />;
}
