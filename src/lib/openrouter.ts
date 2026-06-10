import OpenAI from "openai";

// OpenRouter client — uses OpenAI SDK compatibility mode
// Base URL: https://openrouter.ai/api/v1
// Docs: https://openrouter.ai/docs/quickstart

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
const SITE_URL = process.env.SITE_URL || "http://localhost:3000";
const SITE_NAME = "AIHotSpot";

// Model aliases for easy switching
export const AI_MODELS = {
  // Fast & affordable for simple tasks
  fast: "~google/gemini-flash-latest",
  // Balanced for most analysis tasks
  balanced: "~anthropic/claude-sonnet-latest",
  // Best quality for complex analysis
  best: "~anthropic/claude-opus-latest",
  // Alternative: GPT-4o
  gpt4o: "~openai/gpt-4o-latest",
} as const;

export type AIModelKey = keyof typeof AI_MODELS;

// Singleton OpenRouter client
let clientInstance: OpenAI | null = null;

export function getOpenRouterClient(): OpenAI {
  if (!clientInstance) {
    clientInstance = new OpenAI({
      baseURL: OPENROUTER_BASE_URL,
      apiKey: OPENROUTER_API_KEY,
      defaultHeaders: {
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
      },
      // Longer timeout for AI analysis
      timeout: 120000,
    });
  }
  return clientInstance;
}

// Check if OpenRouter is configured
export function isAIConfigured(): boolean {
  return !!OPENROUTER_API_KEY && OPENROUTER_API_KEY.length > 10;
}

// Convenience function for non-streaming chat completions
export async function chatCompletion(
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
  }
) {
  const client = getOpenRouterClient();
  const model = options?.model || AI_MODELS.balanced;

  const response = await client.chat.completions.create({
    model,
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 1000,
    stream: false,
  });

  return response;
}

// Streaming convenience function
export async function chatCompletionStream(
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  options?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
  }
) {
  const client = getOpenRouterClient();
  const model = options?.model || AI_MODELS.balanced;

  return client.chat.completions.create({
    model,
    messages,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 1000,
    stream: true,
  });
}

// Cost estimation helper (approximate, per 1K tokens)
const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  [AI_MODELS.fast]: { input: 0.0001, output: 0.0004 },
  [AI_MODELS.balanced]: { input: 0.003, output: 0.015 },
  [AI_MODELS.best]: { input: 0.015, output: 0.075 },
  [AI_MODELS.gpt4o]: { input: 0.0025, output: 0.01 },
};

export function estimateCost(
  model: string,
  inputTokens: number,
  outputTokens: number
): number {
  const pricing = MODEL_PRICING[model] || { input: 0.003, output: 0.015 };
  return (
    (inputTokens / 1000) * pricing.input +
    (outputTokens / 1000) * pricing.output
  );
}
