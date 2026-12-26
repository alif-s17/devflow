"use service";

import { LlmProvider, LlmModel, LlmTemperature, withTimeoutAndRetry } from "./llm-provider";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const DEFAULT_MODEL: LlmModel = "claude-3-sonnet-5-5";
const DEFAULT_TEMPERATURE: LlmTemperature = 0.2;

export class AnthropicLlmProvider implements LlmProvider {
  constructor(
    public readonly model: LlmModel = DEFAULT_MODEL,
    public readonly temperature: LlmTemperature = DEFAULT_TEMPERATURE,
    private readonly apiKey: string,
  ) {}

  async complete(prompt: string, options?: { maxTokens?: number }): Promise<string> {
    return withTimeoutAndRetry(
      async (signal) => {
        const res = await fetch(ANTHROPIC_API_URL, {
          signal,
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": this.apiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: this.model,
            max_tokens: options?.maxTokens ?? 1024,
            temperature: this.temperature,
            system: "You are a helpful assistant that responds with valid JSON only.",
            messages: [{ role: "user", content: prompt }],
          }),
        });

        if (!res.ok) {
          const text = await res.text();
          throw new Error(`Anthropic API error (${res.status}): ${text}`);
        }

        const data = await res.json();
        return data.content?.[0]?.text ?? "";
      },
      30000,
      3,
      500,
    );
  }

  countTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.complete("ping", { maxTokens: 1 });
      return true;
    } catch {
      return false;
    }
  }
}

export function createAnthropicProvider(
  apiKey: string,
  model: LlmModel = DEFAULT_MODEL,
  temperature: LlmTemperature = DEFAULT_TEMPERATURE,
): AnthropicLlmProvider {
  return new AnthropicLlmProvider(model, temperature, apiKey);
}
