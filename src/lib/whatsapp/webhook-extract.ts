export type WhatsAppInboundBatch = {
  phoneNumberId?: string;
  contactNameByWaId: Record<string, string>;
  messages: Array<{
    from: string;
    id?: string;
    type: string;
    textBody?: string;
    timestamp?: string;
  }>;
};

function collectContactNames(value: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  const contacts = value.contacts as
    | Array<{ wa_id?: string; profile?: { name?: string } }>
    | undefined;
  if (!Array.isArray(contacts)) return out;
  for (const c of contacts) {
    if (c.wa_id && typeof c.profile?.name === "string" && c.profile.name.trim()) {
      out[c.wa_id] = c.profile.name.trim();
    }
  }
  return out;
}

/** Groups inbound webhook payloads by `changes[].value` (messages + optional contact names). */
export function extractInboundWhatsAppBatches(payload: unknown): WhatsAppInboundBatch[] {
  const batches: WhatsAppInboundBatch[] = [];
  const root = payload as { entry?: unknown[] };
  if (!Array.isArray(root.entry)) return batches;

  for (const entry of root.entry) {
    const changes = (entry as { changes?: unknown[] }).changes;
    if (!Array.isArray(changes)) continue;

    for (const change of changes) {
      const value = (change as { value?: Record<string, unknown> }).value;
      if (!value || typeof value !== "object") continue;

      const metadata = value.metadata as { phone_number_id?: string } | undefined;
      const contactNameByWaId = collectContactNames(value);
      const rawMessages = value.messages as unknown[] | undefined;
      if (!Array.isArray(rawMessages) || rawMessages.length === 0) continue;

      const messages: WhatsAppInboundBatch["messages"] = [];

      for (const msg of rawMessages) {
        const m = msg as {
          from?: string;
          id?: string;
          type?: string;
          text?: { body?: string };
          timestamp?: string;
        };
        if (!m.from || !m.type) continue;
        messages.push({
          from: m.from,
          id: m.id,
          type: m.type,
          textBody: m.type === "text" ? m.text?.body : undefined,
          timestamp: m.timestamp,
        });
      }

      if (messages.length === 0) continue;

      batches.push({
        phoneNumberId: metadata?.phone_number_id,
        contactNameByWaId,
        messages,
      });
    }
  }

  return batches;
}
