import OpenAI from "openai";
import { getOpenAIConfig, isOpenAIConfigured } from "@/lib/env";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface StreamOpenAIChatOptions {
  systemPrompt: string;
  messages: ChatMessage[];
  signal?: AbortSignal;
}

export { isOpenAIConfigured };

/** Streams assistant text from OpenAI's chat completions endpoint. */
export async function* streamOpenAIChat(
  options: StreamOpenAIChatOptions,
): AsyncGenerator<string> {
  const { apiKey, baseURL, model, timeoutMs } = getOpenAIConfig();
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured");

  const client = new OpenAI({
    apiKey,
    ...(baseURL ? { baseURL } : {}),
    timeout: timeoutMs,
  });

  const stream = await client.chat.completions.create(
    {
      model,
      messages: [
        { role: "system", content: options.systemPrompt },
        ...options.messages,
      ],
      temperature: 0.2,
      max_tokens: 240,
      stream: true,
    },
    { signal: options.signal },
  );

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) yield delta;
  }
}
