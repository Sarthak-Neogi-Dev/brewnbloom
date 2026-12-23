export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface StreamOllamaChatOptions {
  baseUrl: string;
  model: string;
  systemPrompt: string;
  messages: ChatMessage[];
  timeoutMs?: number;
  signal?: AbortSignal;
}

interface OllamaChatChunk {
  message?: { content?: string };
}

interface ChunkDelta {
  delta: string;
  accumulated: string;
}

/**
 * Cheap liveness probe against Ollama's /api/tags endpoint.
 * Returns false quickly if Ollama is not reachable.
 */
export async function isOllamaAvailable(
  baseUrl: string,
  timeoutMs = 1500,
): Promise<boolean> {
  try {
    let base = baseUrl;
    if (base.endsWith("/")) base = base.slice(0, -1);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${base}/api/tags`, { signal: controller.signal });
      return res.ok;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return false;
  }
}

/**
 * Ollama /api/chat streaming sends incremental deltas in message.content,
 * but some proxies/tests send cumulative text. This handles both shapes.
 */
function deltaFromContent(content: string, accumulated: string): ChunkDelta {
  // Ollama streams deltas, but be tolerant of cumulative content:
  // if `content` starts with everything we already emitted, treat it as cumulative.
  if (accumulated.length > 0 && content.startsWith(accumulated)) {
    return { delta: content.slice(accumulated.length), accumulated: content };
  }
  return { delta: content, accumulated: accumulated + content };
}

/**
 * Streams assistant text from Ollama's /api/chat endpoint.
 * Yields text deltas as they arrive.
 */
export async function* streamOllamaChat(
  options: StreamOllamaChatOptions,
): AsyncGenerator<string> {
  const { baseUrl, model, systemPrompt, messages, signal } = options;
  const timeoutMs =
    options.timeoutMs ??
    (process.env.OLLAMA_TIMEOUT_MS ? Number(process.env.OLLAMA_TIMEOUT_MS) : 120000);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", onAbort);
  }

  try {
    let base = baseUrl;
    if (base.endsWith("/")) base = base.slice(0, -1);
    const response = await fetch(`${base}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model,
        stream: true,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        options: { temperature: 0.2, num_predict: 240 },
      }),
      signal: controller.signal,
    });

    if (!response.ok || !response.body) {
      throw new Error(`Ollama request failed with status ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let accumulated = "";

    async function handleChunkLine(line: string): Promise<ChunkDelta | null> {
      const trimmed = line.trim();
      if (!trimmed) return null;
      let parsed: OllamaChatChunk | null = null;
      try {
        parsed = JSON.parse(trimmed) as OllamaChatChunk;
      } catch {
        return null;
      }
      if (!parsed) return null;
      const content = typeof parsed.message?.content === "string" ? parsed.message.content : "";
      return deltaFromContent(content, accumulated);
    }

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let index: number;
      while ((index = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, index).trim();
        buffer = buffer.slice(index + 1);
        if (!line) continue;
        const chunk = await handleChunkLine(line);
        if (chunk && chunk.delta) {
          accumulated = chunk.accumulated;
          yield chunk.delta;
        }
      }
    }
    buffer += decoder.decode();
    const rest = buffer.trim();
    if (rest) {
      const chunk = await handleChunkLine(rest);
      if (chunk && chunk.delta) {
        accumulated = chunk.accumulated;
        yield chunk.delta;
      }
    }
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onAbort);
  }
}
