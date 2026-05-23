import OpenAI from "openai";
import { NextResponse } from "next/server";
import { RECEPTIONIST_SYSTEM_PROMPT } from "@/lib/receptionist-system-prompt";
import { persistInboundWhatsAppMessage, persistOutboundWhatsAppMessage } from "@/lib/leads/whatsapp-persistence";
import { sendWhatsAppText } from "@/lib/whatsapp/send-text";
import { extractInboundWhatsAppBatches } from "@/lib/whatsapp/webhook-extract";
import { isValidWhatsAppSignature } from "@/lib/whatsapp/verify-signature";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN?.trim();
  if (!verifyToken) {
    return new NextResponse("WhatsApp verify token not configured", { status: 503 });
  }

  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === verifyToken && challenge) {
    return new NextResponse(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(request: Request) {
  const verifyConfigured = Boolean(process.env.WHATSAPP_VERIFY_TOKEN?.trim());
  if (!verifyConfigured) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const raw = await request.text();
  const appSecret = process.env.WHATSAPP_APP_SECRET?.trim();
  if (appSecret) {
    const sig = request.headers.get("x-hub-signature-256");
    if (!isValidWhatsAppSignature(raw, sig, appSecret)) {
      return new NextResponse("Invalid signature", { status: 401 });
    }
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const batches = extractInboundWhatsAppBatches(payload);
  const aiEnabled =
    process.env.WHATSAPP_AI_REPLY === "1" ||
    process.env.WHATSAPP_AI_REPLY === "true";

  for (const batch of batches) {
    for (const msg of batch.messages) {
      const contactName = batch.contactNameByWaId[msg.from];

      await persistInboundWhatsAppMessage({
        waId: msg.from,
        waMessageId: msg.id,
        messageType: msg.type,
        textBody: msg.textBody,
        contactDisplayName: contactName,
      });

      console.info("[whatsapp] inbound", {
        phoneNumberId: batch.phoneNumberId,
        id: msg.id,
        from: msg.from,
        type: msg.type,
      });

      if (msg.type !== "text" || !msg.textBody) continue;

      if (!aiEnabled) continue;

      const openaiKey = process.env.OPENAI_API_KEY?.trim();
      if (!openaiKey) {
        console.warn("[whatsapp] WHATSAPP_AI_REPLY enabled but OPENAI_API_KEY is missing");
        continue;
      }

      try {
        const openai = new OpenAI({ apiKey: openaiKey });
        const completion = await openai.chat.completions.create({
          model: process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini",
          messages: [
            { role: "system", content: RECEPTIONIST_SYSTEM_PROMPT },
            { role: "user", content: msg.textBody },
          ],
        });
        const reply = completion.choices[0]?.message?.content?.trim();
        if (!reply) continue;

        const sent = await sendWhatsAppText(msg.from, reply);
        if (!sent.ok) {
          console.error("[whatsapp] send failed", sent.status, sent.body);
          continue;
        }

        await persistOutboundWhatsAppMessage({
          waId: msg.from,
          body: reply,
          kind: "text",
        });
      } catch (e) {
        console.error("[whatsapp] AI reply error", e);
      }
    }
  }

  return NextResponse.json({ ok: true });
}
