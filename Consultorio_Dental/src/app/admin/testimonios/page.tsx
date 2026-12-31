import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { logoutAction } from "../actions";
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

  return (
    <main className="mx-auto max-w-6xl p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Testimonios</h1>
          <p className="text-sm text-muted">Sesión: {admin.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/admin" className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium hover:bg-mist">
            Reservas
          </a>
          <form action={logoutAction}>
            <button className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium hover:bg-mist">
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>

      <section className="mt-6 flex flex-wrap items-center gap-2">
        <FilterLink label={`Todos (${total})`} target="/admin/testimonios" active={!statusFilter} />
        {(["pending", "approved", "rejected"] as const).map((s) => (
          <FilterLink
            key={s}
            label={`${STATUS_LABELS[s]} (${countMap.get(s) ?? 0})`}
            target={`/admin/testimonios?status=${s}`}
            active={statusFilter === s}
          />
        ))}
      </section>

      <section className="mt-6 grid gap-4">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-line bg-white p-10 text-center text-muted">
            No hay testimonios con esos criterios.
          </p>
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
