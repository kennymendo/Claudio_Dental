import { CalendarCheck2, CheckCircle2, Clock4, XCircle, Search, Filter, CalendarDays, Download } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { slotLabel, treatmentLabel } from "@/lib/booking-options";
import { treatments } from "@/content/treatments";
import { BookingRow } from "./booking-row";
import { AdminHeader, StatCard } from "./admin-header";
import { getAdminBadges } from "./badges";
import { NewBookingButton } from "./new-booking-button";
import { RefreshButton } from "./refresh-button";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ status?: string; q?: string }>;

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Completada",
};

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");

  const sp = await searchParams;
  const statusFilter = sp.status && STATUS_LABELS[sp.status] ? sp.status : undefined;
  const query = (sp.q ?? "").trim().toLowerCase();

  const bookings = await prisma.booking.findMany({
    where: {
      ...(statusFilter && { status: statusFilter }),
      ...(query && {
        OR: [
          { name: { contains: query } },
          { email: { contains: query } },
          { phone: { contains: query } },
        ],
      }),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const counts = await prisma.booking.groupBy({ by: ["status"], _count: { _all: true } });
  const countMap = new Map(counts.map((c) => [c.status, c._count._all]));
  const total = counts.reduce((sum, c) => sum + c._count._all, 0);
  const badges = await getAdminBadges();

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <AdminHeader
        title="Reservas"
        subtitle={admin.email ?? ""}
        email={admin.email ?? ""}
        active="reservas"
        badges={badges}
      />

      <section className="animate-fade-in-up mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total" value={total} icon={<CalendarDays className="size-5" />} />
        <StatCard label="Pendientes" value={countMap.get("pending") ?? 0} tone="amber" icon={<Clock4 className="size-5" />} pulse />
        <StatCard label="Confirmadas" value={countMap.get("confirmed") ?? 0} tone="emerald" icon={<CheckCircle2 className="size-5" />} />
        <StatCard label="Completadas" value={countMap.get("completed") ?? 0} tone="slate" icon={<CalendarCheck2 className="size-5" />} />
      </section>

      {/* Barra principal: buscador + acciones */}
      <section className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-line/60 bg-white/80 p-3 shadow-sm backdrop-blur-sm">
        <form className="flex min-w-[260px] flex-1 items-center gap-2" action="/admin">
          {statusFilter && <input type="hidden" name="status" value={statusFilter} />}
          <div className="relative flex-1">
            <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              name="q"
              defaultValue={sp.q ?? ""}
              placeholder="Buscar por nombre, correo o teléfono…"
              className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-24 text-sm outline-none transition-colors focus:border-petrol focus:ring-2 focus:ring-petrol/15"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 h-8 -translate-y-1/2 rounded-lg bg-petrol px-3 text-xs font-semibold text-white transition-colors hover:bg-petrol-deep"
            >
              Buscar
            </button>
          </div>
        </form>
        <div className="flex items-center gap-2">
          <a
            href={`/admin/reservas/export${statusFilter || sp.q ? `?${new URLSearchParams({ ...(statusFilter && { status: statusFilter }), ...(sp.q && { q: sp.q }) }).toString()}` : ""}`}
            title="Exportar las reservas filtradas a CSV (Excel)"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-medium text-ink shadow-sm transition-all hover:border-petrol/30 hover:bg-mist hover:shadow-md"
          >
            <Download aria-hidden className="size-4" />
            <span className="hidden sm:inline">Exportar</span>
          </a>
          <RefreshButton />
          <NewBookingButton treatments={treatments.map((t) => ({ slug: t.slug, name: t.name }))} />
        </div>
      </section>

      {/* Fila de filtros */}
      <section className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-line/60 bg-white/80 p-3 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-1.5 text-muted">
          <Filter aria-hidden className="size-4" />
          <span className="text-xs font-semibold uppercase tracking-wide">Filtrar</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <FilterLink label="Todas" count={total} target="/admin" active={!statusFilter} />
          <FilterLink label="Pendientes" count={countMap.get("pending") ?? 0} target="/admin?status=pending" active={statusFilter === "pending"} icon={<Clock4 aria-hidden className="size-3.5" />} />
          <FilterLink label="Confirmadas" count={countMap.get("confirmed") ?? 0} target="/admin?status=confirmed" active={statusFilter === "confirmed"} icon={<CheckCircle2 aria-hidden className="size-3.5" />} />
          <FilterLink label="Completadas" count={countMap.get("completed") ?? 0} target="/admin?status=completed" active={statusFilter === "completed"} icon={<CalendarCheck2 aria-hidden className="size-3.5" />} />
          <FilterLink label="Canceladas" count={countMap.get("cancelled") ?? 0} target="/admin?status=cancelled" active={statusFilter === "cancelled"} icon={<XCircle aria-hidden className="size-3.5" />} />
        </div>
        {sp.q && (
          <a
            href={statusFilter ? `/admin?status=${statusFilter}` : "/admin"}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted hover:border-petrol/30 hover:text-ink"
          >
            <XCircle aria-hidden className="size-3.5" />
            Limpiar búsqueda: "{sp.q}"
          </a>
        )}
      </section>

      <section className="mt-5 overflow-hidden rounded-2xl border border-line/60 bg-white shadow-sm">
        {bookings.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-mist text-muted">
              <CalendarCheck2 aria-hidden className="size-6" />
            </div>
            <p className="mt-3 font-medium">No hay reservas con esos criterios.</p>
            <p className="text-sm text-muted">Las nuevas solicitudes aparecerán aquí automáticamente.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-mist/70 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="p-3.5">Fecha / Horario</th>
                  <th className="p-3.5">Paciente</th>
                  <th className="p-3.5">Contacto</th>
                  <th className="p-3.5">Tratamiento</th>
                  <th className="p-3.5">Estado</th>
                  <th className="p-3.5">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <BookingRow
                    key={b.id}
                    booking={{
                      id: b.id,
                      date: b.date,
                      slot: b.slot,
                      slotLabel: slotLabel(b.slot),
                      name: b.name,
                      phone: b.phone,
                      email: b.email,
                      treatmentLabel: treatmentLabel(b.treatment),
                      specialist: b.specialist,
                      comment: b.comment,
                      status: b.status,
                      adminNote: b.adminNote,
                      scheduledTime: b.scheduledTime,
                      createdAt: b.createdAt.toISOString(),
                    }}
                  />
                ))}
              </tbody>
            </table>
          </div>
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
