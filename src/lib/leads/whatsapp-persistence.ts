import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "@/lib/firebase/admin";

export async function persistInboundWhatsAppMessage(params: {
  waId: string;
  waMessageId?: string;
  messageType: string;
  textBody?: string;
  contactDisplayName?: string;
}): Promise<void> {
  const db = getAdminFirestore();
  if (!db) return;

  const preview =
    params.messageType === "text" && params.textBody
      ? params.textBody.slice(0, 280)
      : `[${params.messageType}]`;

  const body =
    params.messageType === "text" && params.textBody ? params.textBody : "";

  const leadId = `whatsapp_${params.waId}`;
  const leadRef = db.collection("leads").doc(leadId);

  if (params.waMessageId) {
    const existingMsg = await leadRef
      .collection("whatsapp_messages")
      .doc(params.waMessageId)
      .get();
    if (existingMsg.exists) return;
  }

  const snap = await leadRef.get();
  const existingName = typeof snap.data()?.name === "string" ? snap.data()!.name : undefined;
  const name =
    params.contactDisplayName?.trim() ||
    existingName ||
    `WhatsApp ···${params.waId.slice(-4)}`;

  const batch = db.batch();

  batch.set(
    leadRef,
    {
      source: "whatsapp",
      whatsappWaId: params.waId,
      name,
      vertical: typeof snap.data()?.vertical === "string" ? snap.data()!.vertical : "",
      status: typeof snap.data()?.status === "string" ? snap.data()!.status : "New",
      lastPreview: preview,
      lastActivityAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      ...(snap.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
    },
    { merge: true },
  );

  const msgRef = params.waMessageId
    ? leadRef.collection("whatsapp_messages").doc(params.waMessageId)
    : leadRef.collection("whatsapp_messages").doc();

  batch.set(msgRef, {
    direction: "inbound",
    kind: params.messageType,
    body,
    preview,
    waMessageId: params.waMessageId ?? null,
    createdAt: FieldValue.serverTimestamp(),
  });

  await batch.commit();
}

export async function persistOutboundWhatsAppMessage(params: {
  waId: string;
  body: string;
  kind?: string;
}): Promise<void> {
  const db = getAdminFirestore();
  if (!db) return;

  const preview = params.body.slice(0, 280);
  const leadId = `whatsapp_${params.waId}`;
  const leadRef = db.collection("leads").doc(leadId);
  const snap = await leadRef.get();

  const batch = db.batch();

  batch.set(
    leadRef,
    {
      source: "whatsapp",
      whatsappWaId: params.waId,
      name:
        typeof snap.data()?.name === "string"
          ? snap.data()!.name
          : `WhatsApp ···${params.waId.slice(-4)}`,
      vertical: typeof snap.data()?.vertical === "string" ? snap.data()!.vertical : "",
      status: typeof snap.data()?.status === "string" ? snap.data()!.status : "New",
      lastPreview: preview,
      lastActivityAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      ...(snap.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
    },
    { merge: true },
  );

  const msgRef = leadRef.collection("whatsapp_messages").doc();
  batch.set(msgRef, {
    direction: "outbound",
    kind: params.kind ?? "text",
    body: params.body,
    preview,
    createdAt: FieldValue.serverTimestamp(),
  });

  await batch.commit();
}
