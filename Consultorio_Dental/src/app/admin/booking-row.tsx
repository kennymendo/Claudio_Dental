"use client";

import { useState, useTransition } from "react";
import { deleteBooking, updateBookingNote, updateBookingStatus } from "./actions";

export interface BookingVM {
  id: string;
  date: string;
  slot: string;
  slotLabel: string;
  name: string;
  phone: string;
  email: string;
  treatmentLabel: string;
  specialist: string | null;
  comment: string | null;
  status: string;
  adminNote: string | null;
  createdAt: string;
}

const STATUS_TONE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
  completed: "bg-slate-200 text-slate-700",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Completada",
};

export function BookingRow({ booking }: { booking: BookingVM }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  const [note, setNote] = useState(booking.adminNote ?? "");

  const change = (status: string) => start(() => updateBookingStatus(booking.id, status));
  const saveNote = () => start(() => updateBookingNote(booking.id, note));
  const confirmRemove = () => {
    setConfirming(false);
    start(() => deleteBooking(booking.id));
  };

  return (
    <>
      <tr className="border-t border-line align-top">
        <td className="p-3 font-medium">
          <div>{booking.date}</div>
          <div className="text-xs text-muted">{booking.slotLabel}</div>
        </td>
        <td className="p-3">{booking.name}</td>
        <td className="p-3 text-xs">
          <div>{booking.email}</div>
          <div className="text-muted">{booking.phone}</div>
        </td>
        <td className="p-3">
          <div>{booking.treatmentLabel}</div>
          {booking.specialist && <div className="text-xs text-muted">Esp.: {booking.specialist}</div>}
        </td>
        <td className="p-3">
          <span className={`rounded-full px-2 py-1 text-xs font-semibold ${STATUS_TONE[booking.status] ?? "bg-slate-100"}`}>
            {STATUS_LABEL[booking.status] ?? booking.status}
          </span>
        </td>
        <td className="p-3">
          <button
            onClick={() => setOpen((v) => !v)}
            className="text-sm font-semibold text-lagoon-dark underline underline-offset-4"
          >
            {open ? "Cerrar" : "Gestionar"}
          </button>
        </td>
      </tr>
      {open && (
        <tr className="border-t border-line bg-mist/60">
          <td colSpan={6} className="p-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold uppercase text-muted">Cambiar estado</h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(["pending", "confirmed", "completed", "cancelled"] as const).map((s) => (
                    <button
                      key={s}
                      disabled={pending || booking.status === s}
                      onClick={() => change(s)}
                      className={`rounded-lg border px-3 py-1.5 text-sm ${
                        booking.status === s ? "border-petrol bg-petrol text-white" : "border-line bg-white hover:bg-white"
                      } disabled:opacity-50`}
                    >
                      {STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>
                {booking.comment && (
                  <>
                    <h4 className="mt-4 text-xs font-semibold uppercase text-muted">Comentario del paciente</h4>
                    <p className="mt-1 text-sm">{booking.comment}</p>
                  </>
                )}
                <button
                  onClick={() => setConfirming(true)}
                  disabled={pending}
                  className="mt-4 text-xs font-semibold text-red-700 underline underline-offset-4 disabled:opacity-50"
                >
                  Borrar reserva
                </button>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase text-muted">Nota interna</h4>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={4}
                  maxLength={500}
                  className="mt-2 w-full rounded-xl border border-line bg-white p-2 text-sm outline-none focus:border-petrol"
                />
                <button
                  onClick={saveNote}
                  disabled={pending}
                  className="mt-2 rounded-lg bg-petrol px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  Guardar nota
                </button>
                <p className="mt-3 text-xs text-muted">Creada: {new Date(booking.createdAt).toLocaleString()}</p>
              </div>
            </div>
          </td>
        </tr>
      )}
      {confirming && (
        <ConfirmDeleteModal
          booking={booking}
          onCancel={() => setConfirming(false)}
          onConfirm={confirmRemove}
          pending={pending}
        />
      )}
    </>
  );
}

function ConfirmDeleteModal({
  booking,
  onCancel,
  onConfirm,
  pending,
}: {
  booking: BookingVM;
  onCancel: () => void;
  onConfirm: () => void;
  pending: boolean;
}) {
  return (
    <tr>
      <td colSpan={6} className="p-0">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCancel();
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-full bg-red-100 text-red-700">
                <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 id="delete-title" className="text-lg font-semibold text-ink">¿Borrar esta reserva?</h3>
                <p className="mt-1 text-sm text-muted">
                  Esta acción no se puede deshacer. Se eliminará permanentemente el registro.
                </p>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-mist p-3 text-sm">
              <div className="font-semibold text-ink">{booking.name}</div>
              <div className="text-muted">{booking.treatmentLabel} · {booking.date} · {booking.slotLabel}</div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={onCancel}
                disabled={pending}
                className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium hover:bg-mist disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={pending}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {pending ? "Borrando…" : "Sí, borrar"}
              </button>
            </div>
          </div>
        </div>
      </td>
    </tr>
  );
}
