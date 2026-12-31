"use client";

import { Star, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { submitTestimonial } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { treatments } from "@/content/treatments";
import type { SubmitResult } from "@/lib/leads";

const empty = { name: "", treatment: "", rating: 5, quote: "", email: "", consent: false, website: "" };

export function TestimonialForm({ onClose }: { onClose: () => void }) {
  const [values, setValues] = useState(empty);
  const [status, setStatus] = useState<"idle" | "sending" | SubmitResult["status"]>("idle");
  const [error, setError] = useState<string | null>(null);

  const update = <K extends keyof typeof empty>(key: K, value: (typeof empty)[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    setError(null);

    if (values.name.trim().length < 3) return setError("Escribe tu nombre completo.");
    if (!values.treatment) return setError("Selecciona el tratamiento que recibiste.");
    if (values.quote.trim().length < 20) return setError("Cuéntanos un poco más (mínimo 20 caracteres).");
    if (!values.consent) return setError("Necesitamos tu autorización para publicarlo.");

    setStatus("sending");
    try {
      const result = await submitTestimonial(values);
      setStatus(result.status);
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <Modal onClose={onClose}>
        <div className="p-8 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-lagoon/20 text-lagoon-dark">
            <Star aria-hidden className="size-7" fill="currentColor" />
          </div>
          <h3 className="mt-4 text-2xl font-semibold">¡Gracias por tu testimonio!</h3>
          <p className="mt-2 text-muted">Lo revisaremos antes de publicarlo. Agradecemos que compartas tu experiencia.</p>
          <Button className="mt-6" onClick={onClose}>Cerrar</Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-ink">Comparte tu experiencia</h3>
            <p className="text-sm text-muted">Tu testimonio nos ayuda a mejorar y a otros pacientes a decidirse.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="grid size-9 place-items-center rounded-full text-muted hover:bg-mist">
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-4">
          <label className="grid gap-1 text-sm font-semibold">
            Nombre completo
            <input
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
              maxLength={100}
              className="h-11 rounded-xl border border-line bg-white px-3 text-base font-normal outline-none focus:border-petrol"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Tratamiento que recibiste
            <select
              value={values.treatment}
              onChange={(e) => update("treatment", e.target.value)}
              className="h-11 rounded-xl border border-line bg-white px-3 text-base font-normal outline-none focus:border-petrol"
            >
              <option value="">Elige una opción</option>
              <option value="Primera consulta">Primera consulta</option>
              {treatments.map((t) => <option key={t.slug} value={t.name}>{t.name}</option>)}
            </select>
          </label>

          <div>
            <p className="text-sm font-semibold">Valoración</p>
            <div className="mt-1 flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => update("rating", n as 1 | 2 | 3 | 4 | 5)}
                  aria-label={`${n} de 5`}
                  className="p-1"
                >
                  <Star
                    aria-hidden
                    className={n <= values.rating ? "size-7 text-amber-400" : "size-7 text-slate-300"}
                    fill={n <= values.rating ? "currentColor" : "none"}
                  />
                </button>
              ))}
            </div>
          </div>

          <label className="grid gap-1 text-sm font-semibold">
            Cuéntanos tu experiencia
            <textarea
              value={values.quote}
              onChange={(e) => update("quote", e.target.value)}
              rows={4}
              maxLength={600}
              placeholder="¿Cómo fue tu atención? ¿Qué destacarías?"
              className="rounded-xl border border-line bg-white p-3 text-base font-normal outline-none focus:border-petrol"
            />
            <span className="text-xs font-normal text-muted">{values.quote.length}/600</span>
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Correo (opcional)
            <input
              type="email"
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="Solo lo usaremos si necesitamos verificar tu testimonio"
              className="h-11 rounded-xl border border-line bg-white px-3 text-base font-normal outline-none focus:border-petrol"
            />
          </label>

          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={values.consent}
              onChange={(e) => update("consent", e.target.checked)}
              className="mt-0.5 size-4"
            />
            <span>Autorizo la publicación de este testimonio en la web del consultorio.</span>
          </label>

          <input type="text" name="website" value={values.website} onChange={(e) => update("website", e.target.value)} tabIndex={-1} aria-hidden className="hidden" autoComplete="off" />
        </div>

        {error && <p role="alert" className="mt-4 rounded-xl border border-error/30 bg-error/5 p-3 text-sm text-error">{error}</p>}
        {status === "error" && <p role="alert" className="mt-4 rounded-xl border border-error/30 bg-error/5 p-3 text-sm text-error">No pudimos enviar tu testimonio. Inténtalo de nuevo en unos minutos.</p>}
        {status === "rate_limited" && <p role="alert" className="mt-4 rounded-xl border border-error/30 bg-error/5 p-3 text-sm text-error">Demasiados intentos. Espera unos minutos.</p>}

        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={status === "sending"}>Cancelar</Button>
          <Button type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Enviando…" : "Enviar testimonio"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/60 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl">
        {children}
      </div>
    </div>
  );
}
