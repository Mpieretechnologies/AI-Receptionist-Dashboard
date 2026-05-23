const DEFAULT_GRAPH_VERSION = "v21.0";

export type SendWhatsAppTextResult =
  | { ok: true }
  | { ok: false; status: number; body: string };

export async function sendWhatsAppText(
  toWaId: string,
  textBody: string,
): Promise<SendWhatsAppTextResult> {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  if (!phoneId || !token) {
    return { ok: false, status: 503, body: "WhatsApp messaging env not configured" };
  }

  const version =
    process.env.WHATSAPP_GRAPH_API_VERSION?.trim() || DEFAULT_GRAPH_VERSION;
  const url = `https://graph.facebook.com/${version}/${phoneId}/messages`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: toWaId,
      type: "text",
      text: { preview_url: false, body: textBody },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    return { ok: false, status: res.status, body };
  }

  return { ok: true };
}
