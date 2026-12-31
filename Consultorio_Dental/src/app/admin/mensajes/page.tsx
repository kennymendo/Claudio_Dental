import { Mail, MailOpen, MailCheck, Archive, Filter } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { AdminHeader, StatCard } from "../admin-header";
import { getAdminBadges } from "../badges";
import { RefreshButton } from "../refresh-button";
import { MessageRow } from "./message-row";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ status?: string }>;

const STATUS_LABELS: Record<string, string> = {
  new: "Nuevos",
  read: "Leídos",
  replied: "Respondidos",
  archived: "Archivados",
};

export default async function AdminMessagesPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");

  const sp = await searchParams;
  const statusFilter = sp.status && STATUS_LABELS[sp.status] ? sp.status : undefined;

  const items = await prisma.contactMessage.findMany({
    where: statusFilter ? { status: statusFilter } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const counts = await prisma.contactMessage.groupBy({ by: ["status"], _count: { _all: true } });
  const countMap = new Map(counts.map((c) => [c.status, c._count._all]));
  const total = counts.reduce((sum, c) => sum + c._count._all, 0);
  const badges = await getAdminBadges();

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <AdminHeader
        title="Mensajes"
        subtitle={admin.email ?? ""}
        email={admin.email ?? ""}
        active="mensajes"
        badges={badges}
      />

      <section className="animate-fade-in-up mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total" value={total} icon={<Mail className="size-5" />} />
        <StatCard label="Nuevos" value={countMap.get("new") ?? 0} tone="amber" icon={<Mail className="size-5" />} pulse />
        <StatCard label="Respondidos" value={countMap.get("replied") ?? 0} tone="emerald" icon={<MailCheck className="size-5" />} />
        <StatCard label="Archivados" value={countMap.get("archived") ?? 0} tone="slate" icon={<Archive className="size-5" />} />
      </section>

      <section className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-line/60 bg-white/80 p-3 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-1.5 text-muted">
          <Filter aria-hidden className="size-4" />
          <span className="text-xs font-semibold uppercase tracking-wide">Filtrar</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <FilterLink label="Todos" count={total} target="/admin/mensajes" active={!statusFilter} />
          <FilterLink label="Nuevos" count={countMap.get("new") ?? 0} target="/admin/mensajes?status=new" active={statusFilter === "new"} icon={<Mail aria-hidden className="size-3.5" />} />
          <FilterLink label="Leídos" count={countMap.get("read") ?? 0} target="/admin/mensajes?status=read" active={statusFilter === "read"} icon={<MailOpen aria-hidden className="size-3.5" />} />
          <FilterLink label="Respondidos" count={countMap.get("replied") ?? 0} target="/admin/mensajes?status=replied" active={statusFilter === "replied"} icon={<MailCheck aria-hidden className="size-3.5" />} />
          <FilterLink label="Archivados" count={countMap.get("archived") ?? 0} target="/admin/mensajes?status=archived" active={statusFilter === "archived"} icon={<Archive aria-hidden className="size-3.5" />} />
        </div>
        <div className="ml-auto">
          <RefreshButton />
        </div>
      </section>

      <section className="mt-5 grid gap-4">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-line/60 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-mist text-muted">
              <Mail aria-hidden className="size-6" />
            </div>
            <p className="mt-3 font-medium">No hay mensajes con esos criterios.</p>
            <p className="text-sm text-muted">Los mensajes enviados desde la web aparecerán aquí.</p>
          </div>
        ) : (
          items.map((m) => (
            <MessageRow
              key={m.id}
              item={{
                id: m.id,
                name: m.name,
                email: m.email,
                message: m.message,
                status: m.status,
                createdAt: m.createdAt.toISOString(),
              }}
            />
          ))
        )}
      </section>
    </main>
  );
}

function FilterLink({
  label,
  count,
  target,
  active,
  icon,
}: {
  label: string;
  count: number;
  target: string;
  active: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <Link
      href={target}
      prefetch
      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 ${
        active ? "border-petrol bg-petrol text-white shadow-md" : "border-line bg-white text-ink hover:border-petrol/30 hover:bg-mist hover:shadow-sm"
      }`}
    >
      {icon}
      {label}
      <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${active ? "bg-white/20" : "bg-mist text-muted"}`}>{count}</span>
    </Link>
  );
}
