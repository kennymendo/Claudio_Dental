import { ChevronLeft, ChevronRight, CalendarRange } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { slotLabel, treatmentLabel } from "@/lib/booking-options";
import { AdminHeader } from "../admin-header";
import { getAdminBadges } from "../badges";
import { RefreshButton } from "../refresh-button";
import { DaySelector } from "./day-selector";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ m?: string; d?: string }>;

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

/** Devuelve YYYY-MM-DD en zona horaria local. */
function toISODate(year: number, month: number, day: number) {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export default async function CalendarPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");

  const sp = await searchParams;
  const today = new Date();
  const todayIso = toISODate(today.getFullYear(), today.getMonth(), today.getDate());

  // Mes actual: sp.m = "YYYY-MM"
  const mParam = sp.m && /^\d{4}-\d{2}$/.test(sp.m) ? sp.m : `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const [year, monthIdx] = mParam.split("-").map(Number);
  const month = monthIdx - 1; // 0-based

  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Inicio de semana: lunes = 0
  const startWeekday = (firstOfMonth.getDay() + 6) % 7;

  const monthStart = toISODate(year, month, 1);
  const monthEnd = toISODate(year, month, daysInMonth);

  // Reservas activas del mes (ocultamos canceladas y completadas: no aportan al calendario).
  const bookings = await prisma.booking.findMany({
    where: {
      date: { gte: monthStart, lte: monthEnd },
      status: { in: ["pending", "confirmed"] },
    },
    orderBy: [{ date: "asc" }, { scheduledTime: "asc" }, { slot: "asc" }],
  });

  // Agrupar por fecha
  const byDate = new Map<string, typeof bookings>();
  for (const b of bookings) {
    const arr = byDate.get(b.date) ?? [];
    arr.push(b);
    byDate.set(b.date, arr);
  }

  // Día seleccionado: sp.d, o el día actual si cae en este mes, o el primero
  const selectedDay = sp.d && /^\d{4}-\d{2}-\d{2}$/.test(sp.d)
    ? sp.d
    : todayIso.startsWith(mParam)
      ? todayIso
      : monthStart;
  const selectedBookings = byDate.get(selectedDay) ?? [];

  // Navegación de mes
  const prevDate = new Date(year, month - 1, 1);
  const nextDate = new Date(year, month + 1, 1);
  const prevParam = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
  const nextParam = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, "0")}`;

  // Celdas del calendario (42 = 6 semanas × 7 días)
  const cells: Array<{ day: number | null; iso?: string; isToday?: boolean; isSelected?: boolean }> = [];
  for (let i = 0; i < startWeekday; i++) cells.push({ day: null });
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = toISODate(year, month, d);
    cells.push({ day: d, iso, isToday: iso === todayIso, isSelected: iso === selectedDay });
  }
  while (cells.length < 42) cells.push({ day: null });

  const totalMonth = bookings.length;
  const pendingMonth = bookings.filter((b) => b.status === "pending").length;
  const badges = await getAdminBadges();

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <AdminHeader
        title="Calendario"
        subtitle={admin.email ?? ""}
        email={admin.email ?? ""}
        active="calendario"
        badges={badges}
      />

      <section className="animate-fade-in-up mt-5 overflow-hidden rounded-2xl border border-line/60 bg-white shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <Link
              href={`/admin/calendario?m=${prevParam}`}
              prefetch
              className="grid size-9 place-items-center rounded-xl border border-line bg-white text-muted transition-colors hover:border-petrol/30 hover:bg-mist hover:text-ink"
              aria-label="Mes anterior"
            >
              <ChevronLeft aria-hidden className="size-4" />
            </Link>
            <h2 className="min-w-[12rem] text-center text-lg font-semibold capitalize">
              {MONTHS[month]} {year}
            </h2>
            <Link
              href={`/admin/calendario?m=${nextParam}`}
              prefetch
              className="grid size-9 place-items-center rounded-xl border border-line bg-white text-muted transition-colors hover:border-petrol/30 hover:bg-mist hover:text-ink"
              aria-label="Mes siguiente"
            >
              <ChevronRight aria-hidden className="size-4" />
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-mist px-3 py-1 text-xs font-medium text-ink">
              {totalMonth} citas · {pendingMonth} pendientes
            </span>
            <Link
              href={`/admin/calendario?m=${todayIso.slice(0, 7)}&d=${todayIso}`}
              prefetch
              className="rounded-xl border border-line bg-white px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-petrol/30 hover:bg-mist"
            >
              Hoy
            </Link>
            <RefreshButton />
          </div>
        </header>

        {/* Días de la semana (solo en tablet+) */}
        <div className="hidden grid-cols-7 border-b border-line/60 bg-mist/40 text-center text-xs font-semibold uppercase tracking-wide text-muted sm:grid">
          {WEEKDAYS.map((w) => (
            <div key={w} className="p-2.5">{w}</div>
          ))}
        </div>

        {/* Grid del mes */}
        <DaySelector cells={cells} byDate={byDate} monthParam={mParam} />
      </section>

      {/* Detalle del día seleccionado */}
      <section className="mt-5 rounded-2xl border border-line/60 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <CalendarRange aria-hidden className="size-5 text-petrol" />
            Citas del {new Date(selectedDay + "T12:00:00").toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Lima" })}
          </h3>
          <span className="rounded-full bg-petrol/10 px-3 py-1 text-xs font-semibold text-petrol">{selectedBookings.length} cita{selectedBookings.length === 1 ? "" : "s"}</span>
        </div>

        {selectedBookings.length === 0 ? (
          <p className="mt-4 rounded-xl bg-mist/60 p-6 text-center text-sm text-muted">
            No hay citas registradas para este día.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {selectedBookings.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/60 bg-mist/30 p-3.5">
                <div className="flex items-center gap-3">
                  {b.scheduledTime ? (
                    <div className="grid size-12 shrink-0 place-items-center rounded-full bg-petrol text-xs font-bold text-white shadow-sm">
                      {b.scheduledTime}
                    </div>
                  ) : (
                    <div className="grid size-12 shrink-0 place-items-center rounded-full bg-petrol/10 text-[10px] font-semibold uppercase text-petrol">
                      {slotLabel(b.slot).slice(0, 3)}
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-ink">{b.name}</p>
                    <p className="text-xs text-muted">{treatmentLabel(b.treatment)} · {b.phone}</p>
                    {!b.scheduledTime && (
                      <p className="mt-0.5 text-[11px] text-amber-700">⚠ Sin hora asignada · preferencia: {slotLabel(b.slot).toLowerCase()}</p>
                    )}
                  </div>
                </div>
                <StatusPill status={b.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800 ring-amber-200",
    confirmed: "bg-emerald-100 text-emerald-800 ring-emerald-200",
    cancelled: "bg-red-100 text-red-800 ring-red-200",
    completed: "bg-slate-200 text-slate-700 ring-slate-300",
  };
  const label: Record<string, string> = {
    pending: "Pendiente",
    confirmed: "Confirmada",
    cancelled: "Cancelada",
    completed: "Completada",
  };
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-semibold ring-1 ring-inset ${tone[status] ?? "bg-slate-100 ring-slate-200"}`}>
      {label[status] ?? status}
    </span>
  );
}
