import { PageHeader } from "@/components/page-header";
import { CopyButton } from "@/components/copy-button";
import { WhatsAppTemplateForm } from "@/components/whatsapp-template-form";
import { isFirestoreAdminConfigured } from "@/lib/firebase/admin";
import { listWhatsAppLeadsFromFirestore } from "@/lib/leads/dashboard-rows";
import { getWhatsAppDashboardState } from "@/lib/whatsapp/config";

export const dynamic = "force-dynamic";

function Mono({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={`font-mono text-xs text-zinc-700 ${className ?? ""}`}>{children}</span>
  );
}

export default async function WhatsAppPage() {
  const s = getWhatsAppDashboardState();
  const firestoreReady = isFirestoreAdminConfigured();
  const recentLeads = firestoreReady ? await listWhatsAppLeadsFromFirestore(10) : [];

  let statusLabel: string;
  let statusClass: string;
  if (s.webhookReady && s.messagingReady) {
    statusLabel = "Connected — webhook + messaging";
    statusClass = "text-emerald-700";
  } else if (s.webhookReady) {
    statusLabel = "Webhook ready — add Phone number ID + Access token for outbound / AI replies";
    statusClass = "text-amber-700";
  } else {
    statusLabel = "Not configured — add WHATSAPP_VERIFY_TOKEN (see .env.example)";
    statusClass = "text-amber-700";
  }

  return (
    <div>
      <PageHeader
        title="WhatsApp"
        description="Meta Cloud API integration: connect a number, verify webhooks, sync conversations into leads, send templates."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-zinc-900">Connection</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Status</dt>
              <dd className={`font-medium ${statusClass}`}>{statusLabel}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Phone number ID</dt>
              <dd>
                <Mono>{s.phoneNumberId ?? "—"}</Mono>
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">WABA ID</dt>
              <dd>
                <Mono>{s.wabaId ?? "—"}</Mono>
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-zinc-100 pt-3">
              <dt className="text-zinc-500">Firestore sync</dt>
              <dd className="text-xs text-zinc-600">
                {firestoreReady ? (
                  <span className="font-medium text-emerald-700">Enabled — inbound leads saved</span>
                ) : (
                  <span>
                    Off — add <Mono className="text-zinc-600">FIREBASE_SERVICE_ACCOUNT_JSON</Mono>
                  </span>
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Access token</dt>
              <dd className="text-xs text-zinc-600">
                {s.hasAccessToken ? "Set (server-side)" : "Not set"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Webhook verify token</dt>
              <dd className="text-xs text-zinc-600">
                {s.hasVerifyToken ? "Set (server-side)" : "Not set"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">App secret (signature check)</dt>
              <dd className="text-xs text-zinc-600">
                {s.hasAppSecret ? "Set — POST bodies verified" : "Optional — recommended in production"}
              </dd>
            </div>
          </dl>
        </section>
        <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-zinc-900">Webhook (production)</h2>
          <p className="mt-2 text-sm text-zinc-600">
            In Meta Developer Console → your app → WhatsApp → Configuration, set Callback URL to this
            endpoint and the Verify token to the same value as{" "}
            <Mono className="text-zinc-600">WHATSAPP_VERIFY_TOKEN</Mono> in{" "}
            <Mono className="text-zinc-600">.env.local</Mono>. Subscribe to{" "}
            <Mono className="text-zinc-600">messages</Mono>.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="min-w-0 flex-1 rounded-lg bg-zinc-100 px-3 py-2 font-mono text-xs text-zinc-800 break-all">
              {s.webhookUrl}
            </div>
            <CopyButton text={s.webhookUrl} />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-zinc-500">
            Set <Mono className="text-zinc-600">NEXT_PUBLIC_APP_URL</Mono> (or deploy to Vercel) so this URL
            matches your public HTTPS origin. For local testing use{" "}
            <a
              className="font-medium text-zinc-700 underline"
              href="https://developers.facebook.com/docs/graph-api/webhooks/getting-started/#local-development"
              target="_blank"
              rel="noreferrer"
            >
              Meta&apos;s tunneling guidance
            </a>
            .
          </p>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            Optional: set <Mono className="text-zinc-600">WHATSAPP_AI_REPLY=true</Mono> and{" "}
            <Mono className="text-zinc-600">OPENAI_API_KEY</Mono> to auto-reply to inbound text with the same
            receptionist prompt as the Chat page.
          </p>
        </section>
      </div>

      <section className="mt-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-zinc-900">Recent WhatsApp leads</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Pulled from Firestore when Admin credentials are configured. Opens full pipeline on the Leads page.
        </p>
        {!firestoreReady ? (
          <p className="mt-4 text-sm text-amber-800">
            Configure Firebase Admin (<Mono className="text-zinc-800">FIREBASE_SERVICE_ACCOUNT_JSON</Mono>) to
            mirror webhook traffic into <Mono className="text-zinc-800">leads/</Mono>.
          </p>
        ) : recentLeads.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            No WhatsApp conversations yet — send a message to your business number to create the first lead.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-100 border border-zinc-100 rounded-lg">
            {recentLeads.map((row) => (
              <li key={row.key} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span className="font-medium text-zinc-900">{row.name}</span>
                <span className="text-zinc-500">{row.lastDisplay}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-zinc-900">Send a template</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Sends an approved template through the Cloud API (business-initiated conversations).
        </p>
        <WhatsAppTemplateForm messagingReady={s.messagingReady} />
      </section>

      <section className="mt-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-zinc-900">Message templates</h2>
        <p className="mt-2 text-sm text-zinc-600">
          Create and approve templates in Meta Business Suite. Override labels below with{" "}
          <Mono className="text-zinc-600">WHATSAPP_TEMPLATE_*_STATUS</Mono> in{" "}
          <Mono className="text-zinc-600">.env.local</Mono>.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-zinc-700">
          <li className="flex justify-between gap-4 border-b border-zinc-100 py-2">
            <span className="font-mono text-xs">appointment_reminder</span>
            <span className="text-right text-zinc-500">{s.templateAppointmentReminder}</span>
          </li>
          <li className="flex justify-between gap-4 border-b border-zinc-100 py-2">
            <span className="font-mono text-xs">lead_followup</span>
            <span className="text-right text-zinc-500">{s.templateLeadFollowup}</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
