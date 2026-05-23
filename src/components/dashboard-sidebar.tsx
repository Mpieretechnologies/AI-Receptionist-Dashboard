"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/", label: "Overview" },
  { href: "/chat", label: "AI Chatbot" },
  { href: "/whatsapp", label: "WhatsApp" },
  { href: "/leads", label: "Leads" },
  { href: "/appointments", label: "Appointments" },
  { href: "/analytics", label: "Analytics" },
] as const;

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-zinc-200 bg-zinc-950 text-zinc-100">
      <div className="border-b border-zinc-800 px-4 py-5">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Demo
        </p>
        <p className="mt-1 font-semibold text-white">AI Receptionist</p>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 p-2">
      {nav.map((item) => {
        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-zinc-800 text-white"
                : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
      </nav>
      <div className="border-t border-zinc-800 p-3 text-xs text-zinc-500">
        Clinics · Salons · Real estate
      </div>
    </aside>
  );
}
