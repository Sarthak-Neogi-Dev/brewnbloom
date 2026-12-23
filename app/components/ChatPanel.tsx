"use client";

import { useRef, useState } from "react";
import { CAFE } from "@/lib/cafe-info";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: "ollama" | "fallback" | "referral";
}

const SUGGESTIONS = [
  "What is on the menu?",
  "What are your opening hours?",
  "Any coupons available?",
  "How do I book a table?",
  "Where is the cafe?",
];

const GREETING: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm the Brew and Bloom assistant. Ask me about the menu, opening hours, coupons or booking.",
};

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return `m-${Date.now()}-${idCounter}`;
}

function buildHistory(messages: ChatMessage[]): { role: "user" | "assistant"; content: string }[] {
  return messages
    .filter((m) => m.id !== "welcome")
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content }));
}

function renderContent(content: string) {
  const parts = content.split(new RegExp(` ${CAFE.phone}`));
  return parts.map((part, i) => {
    if (part === CAFE.phone) {
      return (
        <a key={i} href={`tel:${CAFE.phoneHref}`} className="underline underline-offset-2">
          {CAFE.phone}
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function ChatPanel({ fullPage = false }: { fullPage?: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const updateLast = (id: string, patch: Partial<ChatMessage>) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const sendMessage = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;

    setMessages((prev) => [...prev, { id: nextId(), role: "user", content: text }]);
    setInput("");
    setBusy(true);
    setTyping(true);

    let response: Response;
    try {
      response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: buildHistory(messages),
        }),
      });
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "assistant",
          content: `I'm having trouble reaching the assistant right now. Please call us at ${CAFE.phone}.`,
        },
      ]);
      setBusy(false);
      setTyping(false);
      return;
    }

    if (!response.ok) {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "assistant",
          content: `Sorry, something went wrong. Please call us at ${CAFE.phone}.`,
        },
      ]);
      setBusy(false);
      setTyping(false);
      return;
    }

    const source = (response.headers.get("x-chat-source") ?? "fallback") as
      | "ollama"
      | "fallback"
      | "referral";
    const assistantId = nextId();
    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: "assistant", content: "", source },
    ]);
    setTyping(false);

    if (!response.body) {
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, content: "Sorry, no response." } : m)),
      );
      setBusy(false);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let acc = "";
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        updateLast(assistantId, { content: acc });
      }
    } catch {
      // stream interrupted
    }
    setBusy(false);
  };

  return (
    <div className={fullPage ? "mx-auto max-w-3xl" : undefined}>
      <div
        className={fullPage
          ? "rounded-[2rem] border border-espresso/10 bg-paper p-6 shadow-soft sm:p-8"
          : "flex h-[min(70vh,560px)] flex-col overflow-hidden rounded-[2rem] border border-espresso/10 bg-paper shadow-soft"}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-espresso/10 px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta">
              Brew and Bloom assistant
            </p>
            <h2 className="font-display text-xl font-semibold text-espresso">
              Ask us anything
            </h2>
          </div>
          <span className="rounded-full bg-sage-mist px-3 py-1 text-xs font-semibold text-sage-dark">
            Live cafe info
          </span>
        </div>

        {/* Messages */}
        <div
          className="flex-1 space-y-4 overflow-y-auto px-5 py-6"
          aria-live="polite"
        >
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-espresso text-cream"
                    : "bg-sand text-espresso"
                }`}
              >
                <p className="whitespace-pre-wrap">{renderContent(m.content)}</p>
                {m.role === "assistant" && m.source && (
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-cocoa/50">
                    {m.source === "ollama"
                      ? "From local AI"
                      : m.source === "referral"
                        ? "Cafe information"
                        : "Offline assistant"}
                  </p>
                )}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-sand px-4 py-3 text-sm text-cocoa/70">
                Brew and Bloom is typing…
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        <div className="flex flex-wrap gap-2 border-t border-espresso/10 px-5 py-3">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              disabled={busy}
              onClick={() => sendMessage(s)}
              className="rounded-full border border-espresso/15 px-3.5 py-1.5 text-xs font-medium text-espresso transition hover:bg-sand disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          className="flex items-center gap-2 border-t border-espresso/10 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            const value = input.trim();
            if (value && !busy) void sendMessage(value);
          }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about the menu, hours, coupons…"
            className="min-w-0 flex-1 rounded-full border border-espresso/15 bg-cream px-4 py-2.5 text-sm text-espresso placeholder:text-cocoa/40 focus:border-terracotta focus:outline-none"
            aria-label="Message the assistant"
          />
          <button
            type="submit"
            disabled={busy || input.trim().length === 0}
            className="shrink-0 rounded-full bg-espresso px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-cocoa disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
