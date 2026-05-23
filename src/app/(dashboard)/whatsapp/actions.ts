"use server";

import { persistOutboundWhatsAppMessage } from "@/lib/leads/whatsapp-persistence";
import { sendWhatsAppTemplateMessage } from "@/lib/whatsapp/send-template";

export type SendTemplateFormState = {
  ok?: boolean;
  error?: string;
};

export async function sendWhatsAppTemplateAction(
  _prev: SendTemplateFormState | undefined,
  formData: FormData,
): Promise<SendTemplateFormState> {
  const to = formData.get("to")?.toString().trim() ?? "";
  const templateName = formData.get("templateName")?.toString().trim() ?? "";
  const languageCode =
    formData.get("languageCode")?.toString().trim() || "en_US";

  if (!/^\d{8,15}$/.test(to)) {
    return {
      error: "Recipient must be digits only (country code + number, no +).",
    };
  }

  if (!/^[a-z0-9_]+$/.test(templateName)) {
    return {
      error: "Template name should match Meta (lowercase letters, numbers, underscores).",
    };
  }

  const result = await sendWhatsAppTemplateMessage({
    to,
    templateName,
    languageCode,
  });

  if (!result.ok) {
    return {
      error:
        result.status >= 400
          ? `Meta API ${result.status}: ${result.body.slice(0, 400)}`
          : result.body,
    };
  }

  await persistOutboundWhatsAppMessage({
    waId: to,
    body: `Template: ${templateName}`,
    kind: "template",
  });

  return { ok: true };
}
