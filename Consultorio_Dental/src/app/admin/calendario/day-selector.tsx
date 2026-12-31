import Link from "next/link";

interface Booking {
  name: string;
  status: string;
  slot: string;
  scheduledTime: string | null;
}

interface Cell {
  day: number | null;
  iso?: string;
  isToday?: boolean;
  isSelected?: boolean;
}

const SLOT_LABEL: Record<string, string> = {
  manana: "Mañana",
  tarde: "Tarde",
  noche: "Noche",
  indistinto: "Cualquiera",
};

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-amber-400",
  confirmed: "bg-emerald-500",
  completed: "bg-slate-400",
  cancelled: "bg-red-400",
};

export function DaySelector({
  cells,
  byDate,
  monthParam,
}: {
  cells: Cell[];
  byDate: Map<string, Booking[]>;
  monthParam: string;
}) {
  return (
    <>
      {/* Vista de agenda (móvil) */}
      <MobileAgenda cells={cells} byDate={byDate} monthParam={monthParam} />

      {/* Vista de calendario (tablet+) */}
      <div className="hidden grid-cols-7 sm:grid">
      {cells.map((cell, i) => {
        if (cell.day === null) {
          return <div key={i} className="min-h-24 border-b border-r border-line/40 bg-mist/20 last:border-r-0 [&:nth-child(7n)]:border-r-0" />;
        }
        const bookings = cell.iso ? byDate.get(cell.iso) ?? [] : [];
        const counts = {
          pending: bookings.filter((b) => b.status === "pending").length,
          confirmed: bookings.filter((b) => b.status === "confirmed").length,
        };
        const total = bookings.length;
        // Columna del día (0-6). Los últimos de la semana abren tooltip a la izquierda.
        const col = i % 7;
        const alignRight = col >= 5;
        return (
          <div
            key={i}
            className={`group relative border-b border-r border-line/40 last:border-r-0 [&:nth-child(7n)]:border-r-0 ${
              cell.isSelected ? "bg-petrol/5 ring-2 ring-inset ring-petrol" : ""
            }`}
          >
            <Link
              href={`/admin/calendario?m=${monthParam}&d=${cell.iso}`}
              prefetch
              className="flex min-h-24 flex-col gap-1.5 p-2 text-left transition-colors hover:bg-mist/40"
            >
              <span
                className={`inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  cell.isToday
                    ? "bg-petrol text-white shadow-sm"
                    : cell.isSelected
                      ? "text-petrol"
                      : "text-ink group-hover:text-petrol"
                }`}
              >
                {cell.day}
              </span>
              {total > 0 && (
                <div className="mt-auto flex flex-wrap items-center gap-1">
                  {counts.pending > 0 && <Dot tone="amber" n={counts.pending} />}
                  {counts.confirmed > 0 && <Dot tone="emerald" n={counts.confirmed} />}
                </div>
              )}
            </Link>

            {/* Tooltip con los pacientes y la hora */}
            {total > 0 && (
              <div
                role="tooltip"
                className={`pointer-events-none invisible absolute top-2 z-20 w-64 translate-y-[-4px] rounded-xl border border-line bg-white p-3 opacity-0 shadow-xl transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 ${
                  alignRight ? "right-full mr-2" : "left-full ml-2"
                }`}
              >
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-muted">
                  {total} cita{total === 1 ? "" : "s"} este día
                </p>
                <ul className="grid gap-1.5">
                  {bookings.slice(0, 6).map((b, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-xs">
                      <span className={`size-2 shrink-0 rounded-full ${STATUS_COLOR[b.status] ?? "bg-slate-300"}`} />
                      <span className="w-14 shrink-0 font-semibold text-petrol">
                        {b.scheduledTime ?? SLOT_LABEL[b.slot] ?? b.slot}
                      </span>
                      <span className="truncate text-ink">{b.name}</span>
                    </li>
                  ))}
                  {bookings.length > 6 && (
                    <li className="text-[11px] italic text-muted">y {bookings.length - 6} más…</li>
                  )}
                </ul>
              </div>
            )}
          </div>
        );
      })}
      </div>
    </>
  );
}

/** Vista en lista para móvil: solo los días que tienen citas, con nombres y horas. */
function MobileAgenda({
  cells,
  byDate,
  monthParam,
}: {
  cells: Cell[];
  byDate: Map<string, Booking[]>;
  monthParam: string;
}) {
  const WEEKDAYS_FULL = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const daysWithBookings = cells
    .map((c, i) => ({ cell: c, weekdayIdx: i % 7 }))
    .filter((x) => x.cell.day !== null && x.cell.iso && (byDate.get(x.cell.iso!)?.length ?? 0) > 0);

  if (daysWithBookings.length === 0) {
    return (
      <div className="p-6 text-center sm:hidden">
        <p className="text-sm text-muted">No hay citas este mes.</p>
      </div>
    );
  }

  return (
    <ul className="grid gap-2 p-3 sm:hidden">
      {daysWithBookings.map(({ cell, weekdayIdx }, i) => {
        const bookings = byDate.get(cell.iso!) ?? [];
        return (
          <li key={i}>
            <Link
              href={`/admin/calendario?m=${monthParam}&d=${cell.iso}`}
              prefetch
              className={`flex items-start gap-3 rounded-xl border p-3 transition-colors ${
                cell.isSelected ? "border-petrol bg-petrol/5" : "border-line bg-white hover:bg-mist/40"
              }`}
            >
              <div className={`grid size-12 shrink-0 place-items-center rounded-xl font-semibold ${
                cell.isToday ? "bg-petrol text-white" : "bg-mist text-ink"
              }`}>
                <span className="text-[10px] uppercase leading-none">{WEEKDAYS_FULL[weekdayIdx]}</span>
                <span className="text-base leading-none">{cell.day}</span>
              </div>
              <ul className="flex-1 space-y-1">
                {bookings.slice(0, 4).map((b, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-xs">
                    <span className={`size-2 shrink-0 rounded-full ${STATUS_COLOR[b.status] ?? "bg-slate-300"}`} />
                    <span className="w-14 shrink-0 font-semibold text-petrol">{b.scheduledTime ?? SLOT_LABEL[b.slot] ?? b.slot}</span>
                    <span className="truncate text-ink">{b.name}</span>
                  </li>
                ))}
                {bookings.length > 4 && (
                  <li className="text-[11px] italic text-muted">y {bookings.length - 4} más…</li>
                )}
              </ul>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Dot({ tone, n }: { tone: "amber" | "emerald" | "slate" | "red"; n: number }) {
  const bg = {
    amber: "bg-amber-400",
    emerald: "bg-emerald-500",
    slate: "bg-slate-400",
    red: "bg-red-400",
  }[tone];
  const text = {
    amber: "text-amber-900",
    emerald: "text-emerald-900",
    slate: "text-slate-700",
    red: "text-red-900",
  }[tone];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-line ${text}`}>
      <span className={`size-1.5 rounded-full ${bg}`} />
      {n}
    </span>
  );
}
