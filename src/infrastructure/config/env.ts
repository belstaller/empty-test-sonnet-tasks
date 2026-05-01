/**
 * Infrastructure: Environment Configuration
 *
 * All process.env access is centralised here.
 * No other layer should read environment variables directly.
 *
 * Layer: infrastructure
 */

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing required environment variable: "${key}". ` +
        `Copy .env.example to .env.local and fill in your values.`,
    );
  }
  return value;
}

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const env = {
  openRouter: {
    apiKey: () => required("OPENROUTER_API_KEY"),
    baseUrl: () =>
      optional("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1"),
    model: () =>
      optional("OPENROUTER_MODEL", "anthropic/claude-3-5-sonnet"),
  },
  pythonApi: {
    url: () => optional("PYTHON_API_URL", "http://localhost:8000"),
  },
  app: {
    name: () => optional("NEXT_PUBLIC_APP_NAME", "Sonnet OpenRouter Connection"),
  },
} as const;
