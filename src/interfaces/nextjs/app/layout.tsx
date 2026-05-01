import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sonnet OpenRouter Connection",
  description:
    "Test and explore Claude Sonnet via the OpenRouter API gateway using Clean Architecture.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
            <span className="text-2xl" role="img" aria-label="robot">
              🤖
            </span>
            <div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                Sonnet OpenRouter Connection
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Next.js + Python · Clean Architecture
              </p>
            </div>
          </div>
        </header>
        <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
        <footer className="border-t border-gray-200 dark:border-gray-800 mt-16">
          <div className="max-w-4xl mx-auto px-4 py-4 text-xs text-gray-400 text-center">
            Built with Next.js · Python · Claude Sonnet via OpenRouter
          </div>
        </footer>
      </body>
    </html>
  );
}
