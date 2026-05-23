import type { Timestamp } from "firebase-admin/firestore";
import { formatRelativeTime } from "@/lib/format-relative-time";
import { demoChatSamples } from "@/lib/leads/demo-leads";
import { getAdminFirestore } from "@/lib/firebase/admin";

export type DashboardLeadRow = {
  key: string;
  name: string;
  source: string;
  vertical: string;
  status: string;
  lastDisplay: string;
  sortTime: number;
};

function timestampToDate(ts: Timestamp | undefined): Date | null {
  if (!ts) return null;
  try {
    return ts.toDate();
  } catch {
    return null;
  }
}

export async function listWhatsAppLeadsFromFirestore(limit = 80): Promise<DashboardLeadRow[]> {
  const db = getAdminFirestore();
  if (!db) return [];

  try {
    const snap = await db
      .collection("leads")
      .orderBy("lastActivityAt", "desc")
      .limit(limit)
      .get();

    const rows: DashboardLeadRow[] = [];

    for (const doc of snap.docs) {
      const data = doc.data();
      if (data.source !== "whatsapp") continue;

      const lastAt =
        timestampToDate(data.lastActivityAt as Timestamp | undefined) ?? new Date(0);

      rows.push({
        key: doc.id,
        name: typeof data.name === "string" ? data.name : doc.id,
        source: "WhatsApp",
        vertical: typeof data.vertical === "string" && data.vertical ? data.vertical : "—",
        status: typeof data.status === "string" ? data.status : "New",
        lastDisplay: lastAt.getTime() ? formatRelativeTime(lastAt) : "—",
        sortTime: lastAt.getTime(),
      });
    }

    return rows;
  } catch (e) {
    console.error("[leads] Firestore listWhatsAppLeadsFromFirestore failed:", e);
    return [];
  }
}

/** Live WhatsApp rows first; chat demo samples pinned after (lower sortTime). */
export async function listMergedLeadsForDashboard(): Promise<{
  rows: DashboardLeadRow[];
  firestoreEnabled: boolean;
  liveWhatsAppCount: number;
}> {
  const dbReady = getAdminFirestore() !== null;
  const waRows = await listWhatsAppLeadsFromFirestore();

  const demoRows: DashboardLeadRow[] = demoChatSamples.map((d, i) => ({
    key: `demo-chat-${d.name}-${i}`,
    name: d.name,
    source: d.source,
    vertical: d.vertical,
    status: d.status,
    lastDisplay: d.last,
    sortTime: 10_000 - i,
  }));

  const merged = [...waRows, ...demoRows].sort((a, b) => b.sortTime - a.sortTime);

  return {
    rows: merged,
    firestoreEnabled: dbReady,
    liveWhatsAppCount: waRows.length,
  };
}
