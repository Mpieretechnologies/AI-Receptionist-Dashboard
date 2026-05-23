import { PageHeader } from "@/components/page-header";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const slots = ["9:00", "10:00", "11:00", "2:00", "3:00"];

const booked = new Set(["Mon-10:00", "Wed-2:00", "Thu-11:00"]);

export default function AppointmentsPage() {
  return (
    <div>
      <PageHeader
        title="Appointments"
        description="Grid is static demo data. Hook to Cloud Functions + calendar provider or Firestore availability next."
      />
      <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm">
        <table className="w-full min-w-[36rem] text-center text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50">
              <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                Time
              </th>
              {days.map((d) => (
                <th
                  key={d}
                  className="px-3 py-3 text-xs font-medium uppercase tracking-wide text-zinc-500"
                >
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slots.map((t) => (
              <tr key={t} className="border-b border-zinc-100 last:border-0">
                <td className="px-3 py-3 text-left font-mono text-xs text-zinc-600">
                  {t}
                </td>
                {days.map((d) => {
                  const key = `${d}-${t}`;
                  const isBooked = booked.has(key);
                  return (
                    <td key={key} className="px-2 py-2">
                      <button
                        type="button"
                        disabled={isBooked}
                        className={`h-10 w-full rounded-lg text-xs font-medium transition-colors ${
                          isBooked
                            ? "cursor-not-allowed bg-emerald-100 text-emerald-800"
                            : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                        }`}
                      >
                        {isBooked ? "Booked" : "Available"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
