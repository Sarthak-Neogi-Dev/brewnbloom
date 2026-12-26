import { getCafeKnowledge } from "@/lib/chat-context";
import { getLocalAnswer } from "@/lib/chat-fallback";
import { isOpenAIConfigured, streamOpenAIChat, type ChatMessage } from "@/lib/openai";

const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_ITEMS = 10;
const MAX_MESSAGE_CONTENT = 2000;

function badRequest(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = (await request.json()) as unknown;
  } catch {
    return badRequest("Please send a JSON body.");
  }

  if (typeof body !== "object" || body === null) {
    return badRequest("Please send a JSON object.");
  }

  const { message, history } = body as {
    message?: unknown;
    history?: unknown;
  };

  if (typeof message !== "string" || message.trim().length === 0) {
    return badRequest("Please provide a message.");
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return badRequest(`Messages are limited to ${MAX_MESSAGE_LENGTH} characters.`);
  }

  const historyOk: ChatMessage[] = [];
  if (Array.isArray(history)) {
    for (const item of history.slice(-MAX_HISTORY_ITEMS)) {
      if (typeof item !== "object" || item === null) continue;
      const m = item as { role?: unknown; content?: unknown };
      if (
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.length > 0 &&
        m.content.length <= MAX_MESSAGE_CONTENT
      ) {
        historyOk.push({ role: m.role, content: m.content });
      }
    }
  }

  const knowledge = await getCafeKnowledge();
  const local = await getLocalAnswer(message, knowledge);

  // Out-of-scope questions get the phone referral immediately.
  if (!local.intent) {
    return new Response(`${local.text}\n`, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "x-chat-source": "referral",
      },
    });
  }

  // Without an API key, serve the local answer directly.
  if (!isOpenAIConfigured()) {
    return new Response(`${local.text}\n`, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "x-chat-source": "fallback",
      },
    });
  }

  // Consume the OpenAI stream first so we can set the correct
  // X-Chat-Source header (openai vs fallback) before responding.
  let openaiText = "";
  try {
    for await (const delta of streamOpenAIChat({
      systemPrompt: knowledge.systemPrompt,
      messages: [...historyOk, { role: "user", content: message }],
      signal: request.signal,
    })) {
      if (request.signal.aborted) break;
      openaiText += delta;
    }
  } catch (error) {
    // OpenAI unavailable, misconfigured or timed out: use the local answer.
    console.error(
      "[chat] OpenAI request failed; serving local fallback:",
      error instanceof Error ? error.message : error,
    );
  }

  const source = openaiText.trim().length > 0 ? "openai" : "fallback";
  const text = source === "openai" ? openaiText : local.text;
  return new Response(text.endsWith("\n") ? text : text + "\n", {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "x-chat-source": source,
    },
  });
}
