import Link from "next/link";
import { PageHeader } from "@/components/page-header";

const cards = [
  {
    title: "AI Chatbot",
    desc: "Embeddable-style chat wired to OpenAI via a secure API route.",
    href: "/chat",
  },
  {
    title: "WhatsApp",
    desc: "Connection health, templates, and webhook URL you’ll use in production.",
    href: "/whatsapp",
  },
  {
    title: "Leads",
    desc: "Pipeline view for chat and WhatsApp inquiries (demo data).",
    href: "/leads",
  },
  {
    title: "Appointments",
    desc: "Calendar-style booking surface (wire to your scheduler next).",
    href: "/appointments",
  },
  {
    title: "Analytics",
    desc: "Volume and conversion at a glance.",
    href: "/analytics",
  },
];

export default function OverviewPage() {
  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Demo surfaces for clinics, salons, and real estate — Next.js, Firebase, and OpenAI."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <h2 className="font-semibold text-zinc-900 group-hover:text-zinc-700">
              {c.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">{c.desc}</p>
            <p className="mt-4 text-xs font-medium text-zinc-500">Open →</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
