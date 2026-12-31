import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { slotLabel, treatmentLabel } from "@/lib/booking-options";
import { BookingRow } from "./booking-row";
import { logoutAction } from "./actions";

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
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: 200,
  });

  const counts = await prisma.booking.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const countMap = new Map(counts.map((c) => [c.status, c._count._all]));
  const total = counts.reduce((sum, c) => sum + c._count._all, 0);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Reservas</h1>
          <p className="text-sm text-muted">Sesión: {admin.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/admin/testimonios" className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium hover:bg-mist">
            Testimonios
          </a>
          <form action={logoutAction}>
            <button className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium hover:bg-mist">
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>

      <section className="mt-6 flex flex-wrap items-center gap-2">
        <FilterLink label={`Todas (${total})`} target="/admin" active={!statusFilter} />
        {(["pending", "confirmed", "completed", "cancelled"] as const).map((s) => (
          <FilterLink
            key={s}
            label={`${STATUS_LABELS[s]} (${countMap.get(s) ?? 0})`}
            target={`/admin?status=${s}`}
            active={statusFilter === s}
          />
        ))}
        <form className="ml-auto flex gap-2" action="/admin">
          {statusFilter && <input type="hidden" name="status" value={statusFilter} />}
          <input
            type="search"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Nombre, correo o teléfono"
            className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-petrol"
          />
          <button className="h-10 rounded-xl bg-petrol px-4 text-sm font-semibold text-white">Buscar</button>
        </form>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
        {bookings.length === 0 ? (
          <p className="p-10 text-center text-muted">No hay reservas con esos criterios.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-mist text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="p-3">Fecha / Horario</th>
                <th className="p-3">Paciente</th>
                <th className="p-3">Contacto</th>
                <th className="p-3">Tratamiento</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Acciones</th>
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
                    createdAt: b.createdAt.toISOString(),
                  }}
                />
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}

function FilterLink({ label, target, active }: { label: string; target: string; active: boolean }) {
  return (
    <a
      href={target}
      className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
        active ? "border-petrol bg-petrol text-white" : "border-line bg-white hover:bg-mist"
      }`}
    >
      {label}
    </a>
  );
}
