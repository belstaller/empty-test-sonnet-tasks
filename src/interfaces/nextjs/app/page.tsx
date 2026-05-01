/**
 * Page: Home
 *
 * Landing page — thin UI shell. No business logic here.
 * Links through to the chat interface.
 *
 * Layer: interfaces
 */

import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center gap-8 py-12">
      {/* Hero */}
      <div className="text-center max-w-2xl">
        <div className="text-6xl mb-4" role="img" aria-label="sparkles">
          ✨
        </div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
          Sonnet via OpenRouter
        </h2>
        <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed">
          A production-ready scaffold for chatting with{" "}
          <strong>Claude Sonnet</strong> through the{" "}
          <strong>OpenRouter</strong> gateway, built with clean architecture
          across Next.js and Python.
        </p>
      </div>

      {/* CTA */}
      <div className="flex gap-4 flex-wrap justify-center">
        <Link
          href="/chat"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
        >
          Start chatting →
        </Link>
        <a
          href="https://openrouter.ai/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          OpenRouter docs ↗
        </a>
      </div>

      {/* Architecture overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full mt-4">
        {[
          {
            layer: "Domain",
            emoji: "🏛️",
            desc: "Entities, Value Objects, Repository Interfaces",
          },
          {
            layer: "Application",
            emoji: "⚙️",
            desc: "Use Cases, DTOs, LLM Port",
          },
          {
            layer: "Infrastructure",
            emoji: "🔌",
            desc: "OpenRouter Client, In-Memory Repo",
          },
          {
            layer: "Interfaces",
            emoji: "🖥️",
            desc: "Next.js Routes, React UI, Python API",
          },
        ].map(({ layer, emoji, desc }) => (
          <div
            key={layer}
            className="p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm"
          >
            <div className="text-2xl mb-2">{emoji}</div>
            <div className="font-semibold text-sm text-gray-900 dark:text-white">
              {layer}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-snug">
              {desc}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
