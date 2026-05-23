"use client";

import { useActionState } from "react";
import {
  sendWhatsAppTemplateAction,
  type SendTemplateFormState,
} from "@/app/(dashboard)/whatsapp/actions";

type Props = {
  messagingReady: boolean;
};

export function WhatsAppTemplateForm({ messagingReady }: Props) {
  const [state, formAction, pending] = useActionState<
    SendTemplateFormState | undefined,
    FormData
  >(sendWhatsAppTemplateAction, undefined);

  if (!messagingReady) {
    return (
      <p className="text-sm text-zinc-500">
        Add <span className="font-mono text-xs">WHATSAPP_PHONE_NUMBER_ID</span> and{" "}
        <span className="font-mono text-xs">WHATSAPP_ACCESS_TOKEN</span> to enable sending from the
        dashboard.
      </p>
    );
  }

  return (
    <form action={formAction} className="mt-4 space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-zinc-600">Recipient WhatsApp ID</span>
          <input
            name="to"
            required
            placeholder="15551234567"
            pattern="\d{8,15}"
            className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-sm text-zinc-900 shadow-sm outline-none focus:border-zinc-400"
          />
          <span className="mt-1 block text-xs text-zinc-500">
            Digits only, include country code (no +).
          </span>
        </label>
        <label className="block text-sm">
          <span className="text-zinc-600">Template name</span>
          <input
            name="templateName"
            required
            placeholder="hello_world"
            pattern="[a-z0-9_]+"
            className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-sm text-zinc-900 shadow-sm outline-none focus:border-zinc-400"
          />
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-zinc-600">Language code</span>
        <input
          name="languageCode"
          defaultValue="en_US"
          placeholder="en_US"
          className="mt-1 w-full max-w-xs rounded-lg border border-zinc-200 px-3 py-2 font-mono text-sm text-zinc-900 shadow-sm outline-none focus:border-zinc-400"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-zinc-800 disabled:opacity-60"
        >
          {pending ? "Sending…" : "Send template"}
        </button>
        {state?.ok ? (
          <span className="text-sm font-medium text-emerald-700">Template queued successfully.</span>
        ) : null}
        {state?.error ? (
          <span className="max-w-xl text-sm text-red-700">{state.error}</span>
        ) : null}
      </div>
      <p className="text-xs text-zinc-500">
        Templates must be approved in Meta Business Suite. For templates with variables or buttons,
        call the Graph API directly or extend this form with a JSON components payload.
      </p>
    </form>
  );
}
