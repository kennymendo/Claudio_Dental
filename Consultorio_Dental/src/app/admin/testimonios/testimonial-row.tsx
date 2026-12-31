"use client";

import { Star } from "lucide-react";
import { useState, useTransition } from "react";
import { deleteTestimonial, updateTestimonialStatus } from "../actions";

export interface TestimonialVM {
  id: string;
  name: string;
  treatment: string;
  rating: number;
  quote: string;
  email: string | null;
  status: string;
  createdAt: string;
}

const STATUS_TONE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendiente",
  approved: "Aprobado",
  rejected: "Rechazado",
};

export function TestimonialRow({ item }: { item: TestimonialVM }) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);

  const change = (status: string) => start(() => updateTestimonialStatus(item.id, status));

  return (
    <article className="rounded-2xl border border-line bg-white p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-ink">{item.name}</h3>
          <p className="text-sm text-muted">{item.treatment} · {new Date(item.createdAt).toLocaleString()}</p>
          {item.email && <p className="text-xs text-muted">{item.email}</p>}
        </div>
        <div className="flex items-center gap-2">
          <span className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} aria-hidden className={`size-4 ${n <= item.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
            ))}
          </span>
          <span className={`rounded-full px-2 py-1 text-xs font-semibold ${STATUS_TONE[item.status] ?? "bg-slate-100"}`}>
            {STATUS_LABEL[item.status] ?? item.status}
          </span>
        </div>
      </header>
      <blockquote className="mt-3 rounded-xl bg-mist p-4 text-[0.95rem] text-ink">{item.quote}</blockquote>
      <div className="mt-4 flex flex-wrap gap-2">
        {item.status !== "approved" && (
          <button
            disabled={pending}
            onClick={() => change("approved")}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            Aprobar
          </button>
        )}
        {item.status !== "rejected" && (
          <button
            disabled={pending}
            onClick={() => change("rejected")}
            className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm hover:bg-mist disabled:opacity-50"
          >
            Rechazar
          </button>
        )}
        {item.status !== "pending" && (
          <button
            disabled={pending}
            onClick={() => change("pending")}
            className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm hover:bg-mist disabled:opacity-50"
          >
            Volver a pendiente
          </button>
        )}
        <button
          disabled={pending}
          onClick={() => setConfirming(true)}
          className="ml-auto text-xs font-semibold text-red-700 underline underline-offset-4 disabled:opacity-50"
        >
          Borrar
        </button>
      </div>

      {confirming && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setConfirming(false); }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-semibold">¿Borrar este testimonio?</h3>
            <p className="mt-1 text-sm text-muted">No se puede deshacer.</p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setConfirming(false)}
                disabled={pending}
                className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium hover:bg-mist disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={() => { setConfirming(false); start(() => deleteTestimonial(item.id)); }}
                disabled={pending}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                Sí, borrar
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
