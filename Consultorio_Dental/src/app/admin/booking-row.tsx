"use client";

import { Calendar, CalendarCheck2, CheckCircle2, Clock, Clock4, XCircle } from "lucide-react";
import { useState, useTransition } from "react";
import { deleteBooking, updateBookingSchedule, updateBookingStatus } from "./actions";

const SLOT_OPTIONS = [
  { value: "manana", label: "Mañana" },
  { value: "tarde", label: "Tarde" },
  { value: "noche", label: "Noche" },
  { value: "indistinto", label: "Cualquiera" },
] as const;

function isoToDisplay(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Formato visible en la tabla: DD-MM-YYYY (con guiones). */
function isoToDash(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split("-");
  return `${d}-${m}-${y}`;
}

function displayToIso(display: string): string {
  const match = display.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return "";
  const [, d, m, y] = match;
  const day = Number(d), mon = Number(m), year = Number(y);
  if (day < 1 || day > 31 || mon < 1 || mon > 12 || year < 2020 || year > 2100) return "";
  const test = new Date(year, mon - 1, day);
  if (test.getFullYear() !== year || test.getMonth() !== mon - 1 || test.getDate() !== day) return "";
  return `${y}-${m}-${d}`;
}

function formatDateMask(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/** Horas de 08:00 a 20:00 cada 30 min. Etiqueta en 12h con am/pm. */
const TIME_SLOTS: { value: string; label: string }[] = (() => {
  const result: { value: string; label: string }[] = [];
  for (let h = 8; h <= 20; h++) {
    for (const m of [0, 30]) {
      if (h === 20 && m === 30) break;
      const hh = String(h).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      const value = `${hh}:${mm}`;
      const h12 = h % 12 === 0 ? 12 : h % 12;
      const ampm = h < 12 ? "am" : "pm";
      const label = `${String(h12).padStart(2, "0")}:${mm} ${ampm}`;
      result.push({ value, label });
    }
  }
  return result;
})();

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
  scheduledTime: string | null;
  createdAt: string;
}

const STATUS_TONE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 ring-amber-200",
  confirmed: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  cancelled: "bg-red-100 text-red-800 ring-red-200",
  completed: "bg-slate-200 text-slate-700 ring-slate-300",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Completada",
};

const STATUS_ICON: Record<string, React.ReactNode> = {
  pending: <Clock4 aria-hidden className="size-3" />,
  confirmed: <CheckCircle2 aria-hidden className="size-3" />,
  cancelled: <XCircle aria-hidden className="size-3" />,
  completed: <CalendarCheck2 aria-hidden className="size-3" />,
};

export function BookingRow({ booking }: { booking: BookingVM }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  const [note, setNote] = useState(booking.adminNote ?? "");
  const [time, setTime] = useState(booking.scheduledTime ?? "");
  const [dateDisplay, setDateDisplay] = useState(isoToDisplay(booking.date));
  const [slot, setSlot] = useState(booking.slot);
  const [dateError, setDateError] = useState<string | null>(null);

  const change = (status: string) => start(() => updateBookingStatus(booking.id, status));
  const saveSchedule = () => {
    const iso = displayToIso(dateDisplay);
    if (!iso) {
      setDateError("Fecha inválida. Usa DD/MM/AAAA");
      return;
    }
    setDateError(null);
    start(async () => {
      await updateBookingSchedule(booking.id, iso, slot, time, note);
      setOpen(false);
    });
  };
  const confirmRemove = () => {
    setConfirming(false);
    start(() => deleteBooking(booking.id));
  };

  return (
    <>
      <tr className={`border-t align-top transition-colors ${
        open
          ? "border-petrol/40 bg-petrol/[0.04] shadow-[inset_4px_0_0_0_var(--color-petrol)]"
          : "border-line/60 hover:bg-mist/40"
      }`}>
        <td className="p-3.5 font-medium">
          <div>{isoToDash(booking.date)}</div>
          {booking.scheduledTime ? (
            <div className="mt-0.5 inline-flex items-center gap-1 rounded-md bg-petrol/10 px-1.5 py-0.5 text-xs font-semibold text-petrol">
              <Clock aria-hidden className="size-3" /> {booking.scheduledTime}
            </div>
          ) : (
            <div className="text-xs text-muted">{booking.slotLabel}</div>
          )}
        </td>
        <td className="p-3.5">
          <div className="font-medium text-ink">{booking.name}</div>
        </td>
        <td className="p-3.5 text-xs">
          <div className="text-ink">{booking.email || "—"}</div>
          <div className="text-muted">{booking.phone}</div>
        </td>
        <td className="p-3.5">
          <div>{booking.treatmentLabel}</div>
          {booking.specialist && <div className="text-xs text-muted">Esp.: {booking.specialist}</div>}
        </td>
        <td className="p-3.5">
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_TONE[booking.status] ?? "bg-slate-100 ring-slate-200"}`}>
            {STATUS_ICON[booking.status]}
            {STATUS_LABEL[booking.status] ?? booking.status}
          </span>
        </td>
        <td className="p-3.5">
          <button
            onClick={() => setOpen((v) => !v)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              open ? "bg-petrol text-white" : "border border-line bg-white text-petrol hover:bg-mist"
            }`}
          >
            {open ? "Cerrar" : "Gestionar"}
          </button>
        </td>
      </tr>
      {open && (
        <tr className="bg-petrol/[0.04] shadow-[inset_4px_0_0_0_var(--color-petrol)]">
          <td colSpan={6} className="p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">Cambiar estado</h4>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(["pending", "confirmed", "completed", "cancelled"] as const).map((s) => (
                    <button
                      key={s}
                      disabled={pending || booking.status === s}
                      onClick={() => change(s)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                        booking.status === s
                          ? "border-petrol bg-petrol text-white shadow-sm"
                          : "border-line bg-white text-ink hover:border-petrol/40 hover:bg-mist"
                      } disabled:opacity-50`}
                    >
                      {STATUS_ICON[s]}
                      {STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>

                <h4 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">Fecha y horario de la cita</h4>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  <div className="grid gap-1">
                    <label className="text-[11px] font-medium text-muted">Fecha</label>
                    <div className="relative">
                      <Calendar aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={dateDisplay}
                        onChange={(e) => {
                          setDateDisplay(formatDateMask(e.target.value));
                          setDateError(null);
                        }}
                        placeholder="DD/MM/AAAA"
                        maxLength={10}
                        className={`h-10 w-full rounded-xl border bg-white pl-9 pr-3 text-sm outline-none focus:border-petrol ${dateError ? "border-error" : "border-line"}`}
                      />
                    </div>
                    {dateError && <span className="text-xs text-error">{dateError}</span>}
                  </div>
                  <div className="grid gap-1">
                    <label className="text-[11px] font-medium text-muted">Franja preferida</label>
                    <select
                      value={slot}
                      onChange={(e) => setSlot(e.target.value)}
                      className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-petrol"
                    >
                      {SLOT_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid gap-1">
                    <label className="text-[11px] font-medium text-muted">Hora exacta</label>
                    <div className="relative">
                      <Clock aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted z-10" />
                      <select
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="h-10 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-sm outline-none focus:border-petrol"
                      >
                        <option value="">Sin asignar</option>
                        {TIME_SLOTS.map((t) => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <button
                    onClick={saveSchedule}
                    disabled={pending}
                    className="rounded-xl bg-petrol px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-petrol-deep disabled:opacity-50"
                  >
                    Guardar cambios
                  </button>
                  <p className="text-xs text-muted">
                    Preferencia original del paciente: <strong>{booking.slotLabel}</strong>
                  </p>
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
                  placeholder="Añade observaciones internas (se guardarán con 'Guardar cambios')"
                  className="mt-2 w-full rounded-xl border border-line bg-white p-2 text-sm outline-none focus:border-petrol"
                />
                <p className="mt-3 text-xs text-muted">Creada: {new Date(booking.createdAt).toLocaleString("es-PE", { timeZone: "America/Lima" })}</p>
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
