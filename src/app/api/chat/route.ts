import OpenAI, {
  APIError,
  AuthenticationError,
  RateLimitError,
} from "openai";
import { NextResponse } from "next/server";
import { RECEPTIONIST_SYSTEM_PROMPT } from "@/lib/receptionist-system-prompt";

export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not set. Add it to .env.local." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const messages = (body as { messages?: { role: string; content: string }[] })
    .messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "messages[] required" }, { status: 400 });
  }

  const openai = new OpenAI({ apiKey: key });

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: RECEPTIONIST_SYSTEM_PROMPT },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant" | "system",
          content: m.content,
        })),
      ],
    });

    const reply = completion.choices[0]?.message?.content ?? "";
    return NextResponse.json({ reply });
  } catch (e) {
    if (e instanceof AuthenticationError) {
      return NextResponse.json(
        {
          code: "openai_auth",
          error:
            "Invalid or expired API key. Check OPENAI_API_KEY in .env.local and rotate the key if it was exposed.",
          helpUrl: "https://platform.openai.com/api-keys",
        },
        { status: 401 },
      );
    }

    if (e instanceof RateLimitError || (e instanceof APIError && e.status === 429)) {
      const body = e.error as { code?: string } | undefined;
      const insufficientQuota =
        body?.code === "insufficient_quota" ||
        /quota|billing|credits/i.test(e.message ?? "");
      return NextResponse.json(
        {
          code: insufficientQuota ? "openai_quota" : "openai_rate_limit",
          error: insufficientQuota
            ? "No API credits or billing inactive. Add a payment method or buy credits for this OpenAI project."
            : "Rate limit reached. Wait a short time and try again, or raise limits in your OpenAI account.",
          helpUrl: "https://platform.openai.com/account/billing",
        },
        { status: 429 },
      );
    }

    if (e instanceof APIError) {
      return NextResponse.json(
        {
          code: "openai_error",
          error: e.message,
        },
        { status: e.status && e.status >= 400 ? e.status : 502 },
      );
    }

    const message = e instanceof Error ? e.message : "OpenAI request failed";
    return NextResponse.json({ code: "unknown", error: message }, { status: 502 });
  }
}
