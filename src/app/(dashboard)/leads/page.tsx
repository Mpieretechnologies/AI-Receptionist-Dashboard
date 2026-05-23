import { PageHeader } from "@/components/page-header";
import { listMergedLeadsForDashboard } from "@/lib/leads/dashboard-rows";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const { rows, firestoreEnabled, liveWhatsAppCount } = await listMergedLeadsForDashboard();

  return (
    <div>
      <PageHeader
        title="Lead management"
        description={
          firestoreEnabled
            ? `Live WhatsApp leads (${liveWhatsAppCount}) sync from webhooks into Firestore; chat rows below are samples.`
            : "WhatsApp leads sync when Firebase Admin is configured; chat rows below are samples."
        }
      />
      {!firestoreEnabled ? (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Add{" "}
          <span className="font-mono text-xs">
            FIREBASE_SERVICE_ACCOUNT_JSON
          </span>{" "}
          (service account from Firebase Console → Project settings → Service accounts) so inbound WhatsApp
          webhooks create documents under{" "}
          <span className="font-mono text-xs">leads/</span>.
        </p>
      ) : null}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Vertical</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last activity</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.key}
                className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50/80"
              >
                <td className="px-4 py-3 font-medium text-zinc-900">{row.name}</td>
                <td className="px-4 py-3 text-zinc-600">{row.source}</td>
                <td className="px-4 py-3 text-zinc-600">{row.vertical}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-800">
                    {row.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-zinc-500">{row.lastDisplay}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
