"use client";

import { useCallback, useRef, useState } from "react";

type Role = "user" | "assistant";

type Msg = { role: Role; content: string };

type ChatError = {
  message: string;
  code?: string;
  helpUrl?: string;
};

export function ChatDemo() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi — I’m your AI receptionist demo. Ask about hours, services, or booking.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;
    setError(null);
    setInput("");
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        error?: string;
        code?: string;
        helpUrl?: string;
      };
      if (!res.ok) {
        throw {
          message: data.error || "Request failed",
          code: data.code,
          helpUrl: data.helpUrl,
        } satisfies ChatError;
      }
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply || "" },
      ]);
    } catch (e) {
      if (
        typeof e === "object" &&
        e !== null &&
        "message" in e &&
        typeof (e as ChatError).message === "string"
      ) {
        setError(e as ChatError);
      } else {
        setError({
          message: e instanceof Error ? e.message : "Something went wrong",
        });
      }
      setMessages((prev) => prev.slice(0, -1));
      setInput(text);
    } finally {
      setLoading(false);
      requestAnimationFrame(() => {
        listRef.current?.scrollTo({
          top: listRef.current.scrollHeight,
          behavior: "smooth",
        });
      });
    }
  }, [input, loading, messages]);

  return (
    <div className="flex h-[min(32rem,70vh)] flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
      <div
        ref={listRef}
        className="flex-1 space-y-3 overflow-y-auto p-4"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-zinc-900 text-white"
                  : "bg-zinc-100 text-zinc-900"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading ? (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-zinc-100 px-4 py-2 text-sm text-zinc-500">
              Thinking…
            </div>
          </div>
        ) : null}
      </div>
      {error ? (
        <div className="border-t border-zinc-100 bg-amber-50 px-4 py-3 text-xs text-amber-950">
          <p className="font-medium">{error.message}</p>
          {(error.code === "openai_quota" ||
            error.code === "openai_rate_limit" ||
            error.code === "openai_auth") && (
            <ol className="mt-2 list-decimal space-y-1 pl-4 text-amber-900/90">
              {error.code === "openai_auth" ? (
                <li>Create a new secret key in OpenAI and update .env.local (never commit keys).</li>
              ) : (
                <>
                  <li>Open Billing in your OpenAI account and confirm payment method / credits.</li>
                  <li>Check Usage limits for your org and this model (e.g. gpt-4o-mini).</li>
                </>
              )}
              <li>Restart the dev server after changing .env.local.</li>
            </ol>
          )}
          {error.helpUrl ? (
            <a
              href={error.helpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block font-medium text-amber-800 underline hover:text-amber-900"
            >
              {error.code === "openai_auth"
                ? "Manage API keys →"
                : "Open billing / account →"}
            </a>
          ) : null}
        </div>
      ) : null}
      <div className="flex gap-2 border-t border-zinc-200 p-3">
        <input
          className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none ring-zinc-400 focus:ring-2"
          placeholder="Message the receptionist…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
          disabled={loading}
        />
        <button
          type="button"
          onClick={() => void send()}
          disabled={loading || !input.trim()}
          className="shrink-0 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}
