"use client";

import { Archive, Mail, MailCheck, MailOpen } from "lucide-react";
import { useState, useTransition } from "react";
import { deleteMessage, updateMessageStatus } from "../actions";

export interface MessageVM {
  id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  createdAt: string;
}

const STATUS_TONE: Record<string, string> = {
  new: "bg-amber-100 text-amber-800 ring-amber-200",
  read: "bg-blue-100 text-blue-800 ring-blue-200",
  replied: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  archived: "bg-slate-200 text-slate-700 ring-slate-300",
};

const STATUS_LABEL: Record<string, string> = {
  new: "Nuevo",
  read: "Leído",
  replied: "Respondido",
  archived: "Archivado",
};

const STATUS_ICON: Record<string, React.ReactNode> = {
  new: <Mail aria-hidden className="size-3" />,
  read: <MailOpen aria-hidden className="size-3" />,
  replied: <MailCheck aria-hidden className="size-3" />,
  archived: <Archive aria-hidden className="size-3" />,
};

const ACCENT_BY_STATUS: Record<string, string> = {
  new: "border-l-amber-400",
  read: "border-l-blue-400",
  replied: "border-l-emerald-500",
  archived: "border-l-slate-300",
};

export function MessageRow({ item }: { item: MessageVM }) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);

  const change = (status: string) => start(() => updateMessageStatus(item.id, status));

  return (
    <article className={`rounded-2xl border border-line/60 border-l-4 bg-white p-5 shadow-sm transition-shadow hover:shadow-md ${ACCENT_BY_STATUS[item.status] ?? "border-l-slate-300"}`}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-full bg-mist text-sm font-semibold text-petrol">
            {item.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="text-base font-semibold text-ink">{item.name}</h3>
            <a href={`mailto:${item.email}`} className="text-sm text-lagoon-dark underline-offset-4 hover:underline">{item.email}</a>
            <p className="text-xs text-muted">{new Date(item.createdAt).toLocaleString("es-PE", { timeZone: "America/Lima" })}</p>
          </div>
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_TONE[item.status] ?? "bg-slate-100 ring-slate-200"}`}>
          {STATUS_ICON[item.status]}
          {STATUS_LABEL[item.status] ?? item.status}
        </span>
      </header>
      <blockquote className="mt-4 whitespace-pre-wrap rounded-xl bg-mist/60 p-4 text-[0.95rem] leading-relaxed text-ink">{item.message}</blockquote>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {item.status === "new" && (
          <button
            disabled={pending}
            onClick={() => change("read")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium transition-colors hover:bg-mist disabled:opacity-50"
          >
            <MailOpen aria-hidden className="size-4" />
            Marcar como leído
          </button>
        )}
        {item.status !== "replied" && (
          <a
            href={`mailto:${item.email}?subject=${encodeURIComponent("Respuesta a tu mensaje")}&body=${encodeURIComponent(`Hola ${item.name},\n\n`)}`}
            onClick={() => change("replied")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
          >
            <MailCheck aria-hidden className="size-4" />
            Responder por correo
          </a>
        )}
        {item.status !== "archived" && (
          <button
            disabled={pending}
            onClick={() => change("archived")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium transition-colors hover:bg-mist disabled:opacity-50"
          >
            <Archive aria-hidden className="size-4" />
            Archivar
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
            <h3 className="text-lg font-semibold">¿Borrar este mensaje?</h3>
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
                onClick={() => { setConfirming(false); start(() => deleteMessage(item.id)); }}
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
