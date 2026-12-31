"use client";

import { CheckCircle2, Clock4, Star, XCircle } from "lucide-react";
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
  pending: "bg-amber-100 text-amber-800 ring-amber-200",
  approved: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  rejected: "bg-red-100 text-red-800 ring-red-200",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendiente",
  approved: "Aprobado",
  rejected: "Rechazado",
};

const STATUS_ICON: Record<string, React.ReactNode> = {
  pending: <Clock4 aria-hidden className="size-3" />,
  approved: <CheckCircle2 aria-hidden className="size-3" />,
  rejected: <XCircle aria-hidden className="size-3" />,
};

const ACCENT_BY_STATUS: Record<string, string> = {
  pending: "border-l-amber-400",
  approved: "border-l-emerald-500",
  rejected: "border-l-red-400",
};

export function TestimonialRow({ item }: { item: TestimonialVM }) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);

  const change = (status: string) => start(() => updateTestimonialStatus(item.id, status));

  return (
    <article className={`rounded-2xl border border-line/60 border-l-4 bg-white p-5 shadow-sm transition-shadow hover:shadow-md ${ACCENT_BY_STATUS[item.status] ?? "border-l-slate-300"}`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-full bg-mist text-sm font-semibold text-petrol">
            {item.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">{item.name}</h3>
            <p className="text-sm text-muted">{item.treatment} · {new Date(item.createdAt).toLocaleString("es-PE", { timeZone: "America/Lima" })}</p>
            {item.email && <p className="text-xs text-muted">{item.email}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex gap-0.5" aria-label={`${item.rating} de 5 estrellas`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} aria-hidden className={`size-4 ${n <= item.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
            ))}
          </span>
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_TONE[item.status] ?? "bg-slate-100 ring-slate-200"}`}>
            {STATUS_ICON[item.status]}
            {STATUS_LABEL[item.status] ?? item.status}
          </span>
        </div>
      </header>
      <blockquote className="mt-4 rounded-xl bg-mist/60 p-4 text-[0.95rem] leading-relaxed text-ink">&ldquo;{item.quote}&rdquo;</blockquote>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {item.status !== "approved" && (
          <button
            disabled={pending}
            onClick={() => change("approved")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-50"
          >
            <CheckCircle2 aria-hidden className="size-4" />
            Aprobar
          </button>
        )}
        {item.status !== "rejected" && (
          <button
            disabled={pending}
            onClick={() => change("rejected")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
          >
            <XCircle aria-hidden className="size-4" />
            Rechazar
          </button>
        )}
        {item.status !== "pending" && (
          <button
            disabled={pending}
            onClick={() => change("pending")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium transition-colors hover:bg-mist disabled:opacity-50"
          >
            <Clock4 aria-hidden className="size-4" />
            Volver a pendiente
          </button>
        )}
        <button
          disabled={pending}
          onClick={() => setConfirming(true)}
          className="ml-auto rounded-lg px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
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
