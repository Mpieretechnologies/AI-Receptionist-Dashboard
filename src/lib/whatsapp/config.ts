function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

/** Public base URL for webhook links (local dev or production). */
export function getPublicAppUrl(): string {
  const explicit =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.APP_URL?.trim() ||
    "";
  if (explicit) return trimTrailingSlash(explicit);
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return trimTrailingSlash(`https://${vercel.replace(/^https?:\/\//, "")}`);
  return "http://localhost:3000";
}

export function getWhatsAppWebhookUrl(): string {
  return `${getPublicAppUrl()}/api/webhooks/whatsapp`;
}

export type WhatsAppDashboardState = {
  webhookUrl: string;
  phoneNumberId: string | null;
  wabaId: string | null;
  hasAccessToken: boolean;
  hasVerifyToken: boolean;
  hasAppSecret: boolean;
  /** Ready for Meta “Subscribe” — webhook can verify and receive events. */
  webhookReady: boolean;
  /** Phone number + token — outbound API (test messages, AI replies). */
  messagingReady: boolean;
  templateAppointmentReminder: string;
  templateLeadFollowup: string;
};

export function getWhatsAppDashboardState(): WhatsAppDashboardState {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() || null;
  const wabaId = process.env.WHATSAPP_WABA_ID?.trim() || null;
  const hasAccessToken = Boolean(process.env.WHATSAPP_ACCESS_TOKEN?.trim());
  const hasVerifyToken = Boolean(process.env.WHATSAPP_VERIFY_TOKEN?.trim());
  const hasAppSecret = Boolean(process.env.WHATSAPP_APP_SECRET?.trim());

  const webhookReady = hasVerifyToken;
  const messagingReady = Boolean(phoneNumberId && hasAccessToken);

  const templateAppointmentReminder =
    process.env.WHATSAPP_TEMPLATE_APPOINTMENT_REMINDER_STATUS?.trim() ||
    (messagingReady ? "Check Meta Business Suite → WhatsApp → Message templates" : "Demo — set env after Meta approval");
  const templateLeadFollowup =
    process.env.WHATSAPP_TEMPLATE_LEAD_FOLLOWUP_STATUS?.trim() ||
    (messagingReady ? "Check Meta Business Suite → WhatsApp → Message templates" : "Demo — set env after Meta approval");

  return {
    webhookUrl: getWhatsAppWebhookUrl(),
    phoneNumberId,
    wabaId,
    hasAccessToken,
    hasVerifyToken,
    hasAppSecret,
    webhookReady,
    messagingReady,
    templateAppointmentReminder,
    templateLeadFollowup,
  };
}
