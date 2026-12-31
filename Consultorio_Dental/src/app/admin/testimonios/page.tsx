import { MessageSquareQuote, Clock4, CheckCircle2, XCircle, Filter } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { AdminHeader, StatCard } from "../admin-header";
import { getAdminBadges } from "../badges";
import { RefreshButton } from "../refresh-button";
import { TestimonialRow } from "./testimonial-row";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ status?: string }>;

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendientes",
  approved: "Aprobados",
  rejected: "Rechazados",
};

export default async function AdminTestimonialsPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");

  const sp = await searchParams;
  const statusFilter = sp.status && STATUS_LABELS[sp.status] ? sp.status : undefined;

  const items = await prisma.testimonial.findMany({
    where: statusFilter ? { status: statusFilter } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const counts = await prisma.testimonial.groupBy({ by: ["status"], _count: { _all: true } });
  const countMap = new Map(counts.map((c) => [c.status, c._count._all]));
  const total = counts.reduce((sum, c) => sum + c._count._all, 0);
  const badges = await getAdminBadges();

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <AdminHeader
        title="Testimonios"
        subtitle={admin.email ?? ""}
        email={admin.email ?? ""}
        active="testimonios"
        badges={badges}
      />

      <section className="animate-fade-in-up mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total" value={total} icon={<MessageSquareQuote className="size-5" />} />
        <StatCard label="Pendientes" value={countMap.get("pending") ?? 0} tone="amber" icon={<Clock4 className="size-5" />} pulse />
        <StatCard label="Aprobados" value={countMap.get("approved") ?? 0} tone="emerald" icon={<CheckCircle2 className="size-5" />} />
        <StatCard label="Rechazados" value={countMap.get("rejected") ?? 0} tone="red" icon={<XCircle className="size-5" />} />
      </section>

      <section className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-line/60 bg-white/80 p-3 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-1.5 text-muted">
          <Filter aria-hidden className="size-4" />
          <span className="text-xs font-semibold uppercase tracking-wide">Filtrar</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <FilterLink label="Todos" count={total} target="/admin/testimonios" active={!statusFilter} />
          <FilterLink label="Pendientes" count={countMap.get("pending") ?? 0} target="/admin/testimonios?status=pending" active={statusFilter === "pending"} icon={<Clock4 aria-hidden className="size-3.5" />} />
          <FilterLink label="Aprobados" count={countMap.get("approved") ?? 0} target="/admin/testimonios?status=approved" active={statusFilter === "approved"} icon={<CheckCircle2 aria-hidden className="size-3.5" />} />
          <FilterLink label="Rechazados" count={countMap.get("rejected") ?? 0} target="/admin/testimonios?status=rejected" active={statusFilter === "rejected"} icon={<XCircle aria-hidden className="size-3.5" />} />
        </div>
        <div className="ml-auto">
          <RefreshButton />
        </div>
      </section>

      <section className="mt-5 grid gap-4">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-line/60 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-mist text-muted">
              <MessageSquareQuote aria-hidden className="size-6" />
            </div>
            <p className="mt-3 font-medium">No hay testimonios con esos criterios.</p>
            <p className="text-sm text-muted">Los testimonios enviados desde la web aparecerán aquí.</p>
          </div>
        ) : (
          items.map((t) => (
            <TestimonialRow
              key={t.id}
              item={{
                id: t.id,
                name: t.name,
                treatment: t.treatment,
                rating: t.rating,
                quote: t.quote,
                email: t.email,
                status: t.status,
                createdAt: t.createdAt.toISOString(),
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
