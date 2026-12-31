"use client";

import { AlertCircle, Calendar, CalendarPlus, CheckCircle2, Clock, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { DEFAULT_COUNTRY, getCountry } from "@/lib/countries";
import { CountrySelect } from "@/propuestas/compartido/country-select";
import { createBookingAdmin } from "./actions";

interface Treatment {
  slug: string;
  name: string;
}

const SLOTS = [
  { value: "manana", label: "Mañana" },
  { value: "tarde", label: "Tarde" },
  { value: "noche", label: "Noche" },
  { value: "indistinto", label: "Cualquiera" },
] as const;

const STATUSES = [
  { value: "confirmed", label: "Confirmada" },
  { value: "pending", label: "Pendiente" },
] as const;

/** Genera horas de 08:00 a 20:00 cada 30 min en formato 24h con etiqueta 12h. */
const TIME_SLOTS: { value: string; label: string }[] = (() => {
  const result: { value: string; label: string }[] = [];
  for (let h = 8; h <= 20; h++) {
    for (const m of [0, 30]) {
      if (h === 20 && m === 30) break; // detener en 20:00
      const hh = String(h).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      const value = `${hh}:${mm}`;
      // Etiqueta 12h: 01:00 pm, 12:30 pm, etc.
      const h12 = h % 12 === 0 ? 12 : h % 12;
      const ampm = h < 12 ? "am" : "pm";
      const label = `${String(h12).padStart(2, "0")}:${mm} ${ampm}`;
      result.push({ value, label });
    }
  }
  return result;
})();

/** Formatea YYYY-MM-DD a DD/MM/YYYY. */
function isoToVisible(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Parsea DD/MM/YYYY a YYYY-MM-DD. Devuelve "" si no es válida. */
function visibleToIso(visible: string): string {
  const match = visible.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return "";
  const [, d, m, y] = match;
  const day = Number(d), mon = Number(m), year = Number(y);
  if (day < 1 || day > 31 || mon < 1 || mon > 12 || year < 2020 || year > 2100) return "";
  const test = new Date(year, mon - 1, day);
  if (test.getFullYear() !== year || test.getMonth() !== mon - 1 || test.getDate() !== day) return "";
  return `${y}-${m}-${d}`;
}

/** Autoformato mientras se escribe: inserta "/" automáticamente. */
function formatDateInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function NewBookingButton({ treatments }: { treatments: Treatment[] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl bg-petrol px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-petrol-deep"
      >
        <CalendarPlus aria-hidden className="size-4" />
        Nueva reserva
      </button>
      {open && <NewBookingModal treatments={treatments} onClose={() => setOpen(false)} />}
    </>
  );
}

function NewBookingModal({ treatments, onClose }: { treatments: Treatment[]; onClose: () => void }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  useEffect(() => {
    setMounted(true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    // Enfocar el nombre del paciente al abrir el modal.
    const t = setTimeout(() => {
      document.getElementById("new-booking-name")?.focus();
    }, 50);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const [values, setValues] = useState({
    name: "",
    phone: "",
    email: "",
    treatment: "",
    specialist: "",
    date: todayIso,
    slot: "manana",
    scheduledTime: "",
    comment: "",
    status: "confirmed",
  });
  const [dateVisible, setDateVisible] = useState(isoToVisible(todayIso));
  const [dateError, setDateError] = useState<string | null>(null);
  const [country, setCountry] = useState<string>(DEFAULT_COUNTRY);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, start] = useTransition();

  const update = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const dial = getCountry(country).dial;
    const phoneWithCode = values.phone.trim() ? `+${dial} ${values.phone.trim()}` : "";
    start(async () => {
      const result = await createBookingAdmin({ ...values, phone: phoneWithCode });
      if (result.ok) {
        setSuccess(true);
        router.refresh();
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setError(result.error);
      }
    });
  };

  if (!mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm sm:items-center"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="my-4 max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl animate-fade-in-up">
        <div className="sticky top-0 flex items-center justify-between gap-4 border-b border-line/60 bg-white/95 p-5 backdrop-blur-sm sm:p-6">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-2xl bg-petrol/10 text-petrol">
              <CalendarPlus aria-hidden className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Nueva reserva</h2>
              <p className="text-sm text-muted">Registra una cita manualmente.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="grid size-9 place-items-center rounded-full text-muted hover:bg-mist">
            <X aria-hidden className="size-5" />
          </button>
        </div>

        {success ? (
          <div className="p-10 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 aria-hidden className="size-7" />
            </div>
            <p className="mt-4 text-lg font-semibold">Reserva creada</p>
            <p className="text-sm text-muted">Aparece ya en el listado.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-4 p-5 sm:p-6">
            <Field label="Nombre del paciente" required>
              <input
                id="new-booking-name"
                value={values.name}
                onChange={(e) => update("name", e.target.value)}
                required
                maxLength={100}
                className={inputCls}
                placeholder="Ej. María Pérez"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Celular" required>
                <div className="flex gap-2">
                  <CountrySelect
                    value={country}
                    onChange={(code) => {
                      setCountry(code);
                      const max = code === "PE" ? 9 : 15;
                      if (values.phone.length > max) update("phone", values.phone.slice(0, max));
                    }}
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    pattern={country === "PE" ? "[0-9]{9}" : "[0-9]*"}
                    maxLength={country === "PE" ? 9 : 15}
                    value={values.phone}
                    onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, country === "PE" ? 9 : 15))}
                    onKeyDown={(e) => {
                      if (["Backspace", "Delete", "Tab", "Enter", "ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
                      if (e.ctrlKey || e.metaKey) return;
                      if (!/^\d$/.test(e.key)) e.preventDefault();
                    }}
                    required
                    className={`${inputCls} flex-1`}
                    placeholder="999123456"
                  />
                </div>
              </Field>
              <Field label="Correo" hint="opcional">
                <input
                  type="email"
                  value={values.email}
                  onChange={(e) => update("email", e.target.value)}
                  className={inputCls}
                  placeholder="paciente@correo.com"
                />
              </Field>
            </div>

            <Field label="Tratamiento" required>
              <select
                value={values.treatment}
                onChange={(e) => update("treatment", e.target.value)}
                required
                className={inputCls}
              >
                <option value="">Elige un tratamiento</option>
                <option value="evaluacion-general">Evaluación general</option>
                {treatments.map((t) => (
                  <option key={t.slug} value={t.slug}>{t.name}</option>
                ))}
              </select>
            </Field>

            <Field label="Especialista" hint="opcional">
              <input
                value={values.specialist}
                onChange={(e) => update("specialist", e.target.value)}
                maxLength={100}
                className={inputCls}
                placeholder="Nombre del odontólogo"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Fecha" required hint="DD/MM/AAAA">
                <div className="relative">
                  <Calendar aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={dateVisible}
                    onChange={(e) => {
                      const formatted = formatDateInput(e.target.value);
                      setDateVisible(formatted);
                      const iso = visibleToIso(formatted);
                      if (iso) {
                        update("date", iso);
                        setDateError(null);
                      } else if (formatted.length === 10) {
                        setDateError("Fecha inválida");
                      } else {
                        setDateError(null);
                      }
                    }}
                    placeholder="DD/MM/AAAA"
                    maxLength={10}
                    required
                    className={`${inputCls} pl-9 ${dateError ? "border-error" : ""}`}
                  />
                </div>
                {dateError && <span className="text-xs text-error">{dateError}</span>}
              </Field>
              <Field label="Horario preferido">
                <select
                  value={values.slot}
                  onChange={(e) => update("slot", e.target.value)}
                  className={inputCls}
                >
                  {SLOTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </Field>
              <Field label="Hora exacta" hint="opcional">
                <div className="relative">
                  <Clock aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted z-10" />
                  <select
                    value={values.scheduledTime}
                    onChange={(e) => update("scheduledTime", e.target.value)}
                    className={`${inputCls} pl-9`}
                  >
                    <option value="">Sin asignar</option>
                    {TIME_SLOTS.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </Field>
            </div>

            <Field label="Comentario" hint="opcional">
              <textarea
                value={values.comment}
                onChange={(e) => update("comment", e.target.value)}
                rows={3}
                maxLength={600}
                className={`${inputCls} resize-none`}
                placeholder="Notas adicionales"
              />
            </Field>

            <Field label="Estado inicial">
              <div className="flex gap-2">
                {STATUSES.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => update("status", s.value)}
                    className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                      values.status === s.value
                        ? "border-petrol bg-petrol text-white"
                        : "border-line bg-white text-ink hover:bg-mist"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </Field>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-error/30 bg-error/5 p-3">
                <AlertCircle aria-hidden className="size-4 shrink-0 text-error" />
                <p className="text-sm text-error">{error}</p>
              </div>
            )}

            <div className="mt-2 flex justify-end gap-2 border-t border-line/60 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={pending}
                className="rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium hover:bg-mist disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={pending}
                className="inline-flex items-center gap-2 rounded-xl bg-petrol px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-petrol-deep disabled:opacity-50"
              >
                {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
                {pending ? "Guardando…" : "Guardar reserva"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}

const inputCls = "h-11 w-full rounded-xl border border-line bg-white px-3 text-base text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-petrol focus:ring-2 focus:ring-petrol/15";

function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="flex items-center gap-1 text-sm font-semibold text-ink">
        {label}
        {required && <span className="text-error">*</span>}
        {hint && <span className="ml-1 text-xs font-normal text-muted">({hint})</span>}
      </span>
      {children}
    </label>
  );
}
