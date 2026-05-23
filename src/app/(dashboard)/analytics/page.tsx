import { PageHeader } from "@/components/page-header";

const series = [
  { label: "Mon", conversations: 42, booked: 12 },
  { label: "Tue", conversations: 56, booked: 18 },
  { label: "Wed", conversations: 38, booked: 9 },
  { label: "Thu", conversations: 61, booked: 21 },
  { label: "Fri", conversations: 49, booked: 14 },
];

const maxConv = Math.max(...series.map((s) => s.conversations));

export default function AnalyticsPage() {
  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Demo metrics. Pipe real counts from Firestore or your analytics warehouse later."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-sm font-semibold text-zinc-900">Conversations vs bookings</h2>
          <div className="mt-6 flex h-48 items-end gap-2">
            {series.map((s) => (
              <div key={s.label} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end justify-center gap-1">
                  <div
                    className="h-full w-1/2 rounded-t-md bg-zinc-300"
                    style={{
                      height: `${(s.conversations / maxConv) * 100}%`,
                      minHeight: "8px",
                    }}
                    title={`${s.conversations} conversations`}
                  />
                  <div
                    className="h-full w-1/2 rounded-t-md bg-emerald-500"
                    style={{
                      height: `${(s.booked / maxConv) * 100}%`,
                      minHeight: "8px",
                    }}
                    title={`${s.booked} booked`}
                  />
                </div>
                <span className="text-xs text-zinc-500">{s.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-6 text-xs text-zinc-600">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-sm bg-zinc-300" /> Conversations
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-sm bg-emerald-500" /> Booked
            </span>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              This week
            </p>
            <p className="mt-2 text-3xl font-semibold text-zinc-900">246</p>
            <p className="text-sm text-zinc-600">Total conversations</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Conversion
            </p>
            <p className="mt-2 text-3xl font-semibold text-emerald-600">29%</p>
            <p className="text-sm text-zinc-600">Chat → appointment (demo)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
