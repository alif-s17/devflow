"use service";

import { AnthropicLlmProvider } from "./anthropic-provider";

export type LlmModel = "claude-3-opus-5-5" | "claude-3-sonnet-5-5" | "claude-3-haiku-5-5";

export type LlmTemperature = 0 | 0.2 | 0.5 | 0.8 | 1;

export interface LlmProvider {
  model: LlmModel;
  temperature: LlmTemperature;

  /** Generate a completion for the given prompt */
  complete: (prompt: string, options?: { maxTokens?: number }) => Promise<string>;

  /** Count tokens for a given text (approximate) */
  countTokens: (text: string) => number;

  /** Check if the provider is available/healthy */
  healthCheck: () => Promise<boolean>;
}

export const enum LlmProviderName {
  Anthropic = "anthropic",
}

export function createLlmProvider(
  name: LlmProviderName,
  apiKey: string,
  defaultModel: LlmModel = "claude-3-sonnet-5-5",
): LlmProvider {
  switch (name) {
    case LlmProviderName.Anthropic:
      return new AnthropicLlmProvider(defaultModel, 0.2, apiKey);
    default:
      throw new Error(`Unknown LLM provider: ${name}`);
  }
}

const DEFAULT_TIMEOUT_MS = 30000;
const MAX_RETRIES = 3;
const BASE_BACKOFF_MS = 500;

// Timeout and retry utility: wraps a factory with a timeout and optional retries
export async function withTimeoutAndRetry<T>(
  factory: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
  maxRetries: number = MAX_RETRIES,
  backoffMs: number = BASE_BACKOFF_MS,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), timeoutMs);

    try {
      const result = await factory(abortController.signal);
      clearTimeout(timeoutId);
      return result;
    } catch (error: unknown) {
      clearTimeout(timeoutId);
      // If not a timeout error, re-throw immediately (don't retry non-timeout errors yet)
      if (error instanceof Error && error.name !== "AbortError") {
        lastError = error;
        throw error;
      }
      // It was a timeout; record error and retry if attempts remain
      lastError = error;
      if (attempt < maxRetries) {
        const delay = backoffMs * 2 ** attempt;
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      break;
    }
  }

  throw lastError;
}

export function classifyError(error: unknown): "timeout" | "rate_limit" | "unavailable" | "other" {
  if (error instanceof Error) {
    if (error.name === "AbortError" || error.message?.includes("timeout")) {
      return "timeout";
    }
    if (error.message?.includes("rate limit") || error.message?.includes("429")) {
      return "rate_limit";
    }
    if (error.message?.includes("unavailable") || error.message?.includes("503")) {
      return "unavailable";
    }
  }
  return "other";
}

export interface AiCallMetadata {
  model: LlmModel;
  temperature: LlmTemperature;
  promptLength: number;
  responseLength: number;
  tokensUsed?: number;
  latencyMs: number;
  status: "success" | "failed";
  error?: "timeout" | "rate_limit" | "unavailable" | "other";
}

export function createAiCallMetadata(
  prompt: string,
  response: string,
  startTime: number,
  status: "success" | "failed",
  error?: "timeout" | "rate_limit" | "unavailable" | "other",
  tokensUsed?: number,
): AiCallMetadata {
  const endTime = Date.now();
  return {
    model: "claude-3-sonnet-5-5", // will be overridden by caller
    temperature: 0.2,
    promptLength: prompt.length,
    responseLength: response.length,
    tokensUsed,
    latencyMs: endTime - startTime,
    status,
    error,
  };
}

export function LlmProviderNameToString(name: LlmProviderName): string {
  return name;
}

export const LlmProviderNameDefault = LlmProviderName.Anthropic;
