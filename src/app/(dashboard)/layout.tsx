import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { FirebaseStatus } from "@/components/firebase-status";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-1 bg-zinc-100">
      <DashboardSidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-end border-b border-zinc-200 bg-white px-6 py-3">
          <FirebaseStatus />
        </div>
        <main className="flex-1 overflow-auto p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
}
