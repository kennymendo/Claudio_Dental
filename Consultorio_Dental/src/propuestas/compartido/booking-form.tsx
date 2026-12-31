"use client";

import { ArrowLeft, ArrowRight, CircleCheck, LoaderCircle, X } from "lucide-react";
import * as m from "motion/react-m";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { submitBooking } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { ConsentField, FieldError, Honeypot, SelectField, TextArea, TextField } from "@/components/ui/fields";
import { FormError } from "@/components/ui/form-status";
import { getTreatment, treatments } from "@/content/treatments";
import { GENERAL_VISIT, slotLabel, timeSlots, treatmentLabel } from "@/lib/booking-options";
import { DEFAULT_COUNTRY, getCountry } from "@/lib/countries";
import { CountrySelect } from "./country-select";
import type { SubmitResult } from "@/lib/leads";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import type { BookingInput, FieldErrors } from "@/lib/validation";
import { DatePicker, formatDate, isClosed } from "./date-picker";

type Values = Omit<BookingInput, "slot"> & { slot: BookingInput["slot"] | "" };
type Errors = FieldErrors<BookingInput>;

const empty: Values = { treatment: "", specialist: "", date: "", slot: "", name: "", phone: "", email: "", comment: "", consent: false, website: "" };

const FIRST_STEP = ["treatment", "date", "slot"] as const;

/** Lee la preselección que llega desde las tarjetas (?tratamiento=…&especialista=…). */
function Preselection({ onChange }: { onChange: (treatment: string, specialist: string) => void }) {
  const params = useSearchParams();
  const treatment = params.get("tratamiento") ?? "";
  const specialist = (params.get("especialista") ?? "").slice(0, 100);
  useEffect(() => {
    if (getTreatment(treatment)) onChange(treatment, specialist);
  }, [treatment, specialist, onChange]);
  return null;
}

/** Las reglas de validación se descargan al interactuar con el formulario, no con la página. */
const loadValidation = () => import("@/lib/validation");

async function validate(values: Values): Promise<Errors> {
  const { validateBooking } = await loadValidation();
  const errors: Errors = validateBooking(values);
  if (!errors.date && isClosed(values.date)) errors.date = "El consultorio no atiende ese día. Elige otra fecha.";
  return errors;
}

export function BookingForm() {
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState<1 | 2>(1);
  const [status, setStatus] = useState<"idle" | "sending" | SubmitResult["status"]>("idle");
  const [country, setCountry] = useState<string>(DEFAULT_COUNTRY);
  const hydrated = useHydrated();
  const card = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const update = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const preselect = useCallback((treatment: string, specialist: string) => {
    setValues((current) => ({ ...current, treatment, specialist }));
    setErrors((current) => ({ ...current, treatment: undefined }));
    setStep(1);
    setStatus("idle");
  }, []);

  /** Muestra los errores y lleva el foco al primero. flushSync garantiza que ya estén pintados. */
  const showErrors = (found: Errors, inStep: 1 | 2) => {
    flushSync(() => {
      setErrors(found);
      setStep(inStep);
    });
    card.current?.querySelector<HTMLElement>('[aria-invalid="true"], fieldset[aria-describedby] button')?.focus();
  };

  const goTo = (next: 1 | 2) => {
    flushSync(() => setStep(next));
    // Al volver al paso 1, restablecer el país por defecto (Perú).
    if (next === 1) setCountry(DEFAULT_COUNTRY);
    card.current?.scrollIntoView({ block: "nearest" });
    if (next === 2) {
      document.getElementById("booking-name")?.focus({ preventScroll: true });
    } else {
      heading.current?.focus({ preventScroll: true });
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;
    let found: Errors;
    try {
      found = await validate(values);
    } catch {
      setStatus("error");
      return;
    }

    const firstStepErrors: Errors = {};
    for (const key of FIRST_STEP) if (found[key]) firstStepErrors[key] = found[key];
    if (Object.keys(firstStepErrors).length > 0) {
      showErrors(firstStepErrors, 1);
      return;
    }
    if (step === 1) {
      setErrors({});
      setStatus("idle");
      goTo(2);
      return;
    }
    if (country === "PE" && values.phone.length !== 9) {
      showErrors({ ...found, phone: "El celular en Perú debe tener 9 dígitos." }, 2);
      return;
    }
    if (Object.keys(found).length > 0) {
      showErrors(found, 2);
      return;
    }

    setStatus("sending");
    try {
      const dial = getCountry(country).dial;
      const payload: BookingInput = { ...(values as BookingInput), phone: `+${dial} ${values.phone}`.trim() };
      const result = await submitBooking(payload);
      setStatus(result.status);
    } catch {
      setStatus("error");
    }
  };

  const summary = values.date && values.slot ? `${treatmentLabel(values.treatment)}, ${formatDate(values.date)}, horario: ${slotLabel(values.slot).toLowerCase()}` : "";

  if (status === "sent") {
    return (
      <div role="status" className="self-start rounded-3xl bg-white p-7 text-ink sm:p-12">
        <CircleCheck aria-hidden strokeWidth={1.5} className="size-14 text-lagoon-dark" />
        <h3 className="title-lg mt-5">¡Su reserva ha sido generada!</h3>
        <p className="mt-4 text-lg text-muted">Nos pondremos en contacto con usted vía WhatsApp o Correo para confirmar los detalles. Muchas gracias.</p>
        <p className="mt-6 rounded-2xl bg-mist p-4 font-medium">{summary}</p>
        <Button variant="outline" className="mt-7" onClick={() => { setValues(empty); setStep(1); setStatus("idle"); setCountry(DEFAULT_COUNTRY); }}>
          Enviar otra solicitud
        </Button>
      </div>
    );
  }

  return (
    <div ref={card} className="scroll-mt-24 self-start rounded-3xl bg-white p-5 text-ink sm:p-10">
      <Suspense>
        <Preselection onChange={preselect} />
      </Suspense>
      <div className="flex items-center justify-between gap-4">
        <h3 ref={heading} tabIndex={-1} className="title-md outline-none">{step === 1 ? "Tu consulta" : "Tus datos"}</h3>
        <p className="text-sm font-medium text-muted">Paso {step} de 2</p>
      </div>
      <div aria-hidden className="mt-3 h-1 overflow-hidden rounded-full bg-mist">
        <div className={cn("h-full rounded-full bg-lagoon-dark transition-[width] duration-500 ease-soft", step === 1 ? "w-1/2" : "w-full")} />
      </div>

      <form noValidate onSubmit={handleSubmit} onFocus={() => void loadValidation().catch(() => {})} aria-label="Solicitud de cita" className="relative mt-7">
        <m.div key={step} initial={{ opacity: 0, x: step === 1 ? -16 : 16 }} animate={{ opacity: 1, x: 0 }} className="grid gap-6">
          {step === 1 ? (
            <>
              <SelectField id="booking-treatment" label="Tratamiento de interés" value={values.treatment} error={errors.treatment} onChange={(e) => update("treatment", e.target.value)}>
                <option value="" disabled>Elige una opción</option>
                <option value={GENERAL_VISIT}>No estoy seguro, quiero una evaluación</option>
                {treatments.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
              </SelectField>
              {values.specialist && (
                <p className="-mt-3 flex items-center gap-2 text-[0.95rem] text-muted">
                  Especialista solicitado: <strong className="text-ink">{values.specialist}</strong>
                  <button type="button" aria-label="Quitar especialista" onClick={() => update("specialist", "")} className="grid size-8 place-items-center rounded-full hover:bg-mist">
                    <X aria-hidden className="size-4" />
                  </button>
                </p>
              )}
              <DatePicker value={values.date} error={errors.date} onChange={(date) => update("date", date)} />
              <fieldset aria-describedby={errors.slot ? "slot-error" : undefined}>
                <legend className="mb-1.5 text-[0.95rem] font-semibold">Horario preferido</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot.value}
                      type="button"
                      aria-pressed={values.slot === slot.value}
                      onClick={() => update("slot", slot.value)}
                      className={cn("min-h-12 rounded-xl border text-base font-medium transition-colors", values.slot === slot.value ? "border-petrol bg-petrol text-white" : "border-line hover:border-lagoon-dark hover:bg-mist")}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
                <FieldError id="slot-error">{errors.slot}</FieldError>
              </fieldset>
              {status === "error" && <FormError status="error" message="Hola, quisiera solicitar una cita." />}
              <Button type="submit" disabled={!hydrated} className="w-full">
                Continuar <ArrowRight aria-hidden className="size-5" />
              </Button>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-4 rounded-2xl bg-mist p-4 text-[0.95rem]">
                <p className="font-medium">{summary}</p>
                <button type="button" onClick={() => goTo(1)} className="shrink-0 font-semibold text-lagoon-dark underline underline-offset-4">Cambiar</button>
              </div>
              <TextField id="booking-name" name="name" label="Nombre completo" autoComplete="name" value={values.name} error={errors.name} onChange={(e) => update("name", e.target.value)} />
              <div className="grid gap-2">
                <label htmlFor="booking-phone" className="text-[0.95rem] font-semibold">Número de celular</label>
                <div className="flex gap-2">
                  <CountrySelect
                    id="booking-country"
                    value={country}
                    onChange={(code) => {
                      setCountry(code);
                      const max = code === "PE" ? 9 : 15;
                      if (values.phone.length > max) update("phone", values.phone.slice(0, max));
                    }}
                  />
                  {(() => {
                    const maxDigits = country === "PE" ? 9 : 15;
                    const placeholder = country === "PE" ? "999123456" : "999123456";
                    return (
                      <input
                        id="booking-phone"
                        name="tel"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        pattern={country === "PE" ? "[0-9]{9}" : "[0-9]*"}
                        maxLength={maxDigits}
                        value={values.phone}
                        onChange={(e) => update("phone", e.target.value.replace(/\D/g, "").slice(0, maxDigits))}
                        onKeyDown={(e) => {
                          if (["Backspace", "Delete", "Tab", "Enter", "ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
                          if (e.ctrlKey || e.metaKey) return;
                          if (!/^\d$/.test(e.key)) e.preventDefault();
                        }}
                        onPaste={(e) => {
                          const text = e.clipboardData.getData("text").replace(/\D/g, "");
                          e.preventDefault();
                          update("phone", (values.phone + text).slice(0, maxDigits));
                        }}
                        aria-invalid={!!errors.phone}
                        aria-describedby={errors.phone ? "booking-phone-error" : undefined}
                        className="h-12 flex-1 rounded-xl border border-line bg-white px-3 text-base outline-none focus:border-petrol aria-[invalid=true]:border-error"
                        placeholder={placeholder}
                      />
                    );
                  })()}
                </div>
                <FieldError id="booking-phone-error">{errors.phone}</FieldError>
              </div>
              <TextField id="booking-email" name="email" type="email" label="Correo electrónico" optional autoComplete="email" value={values.email} error={errors.email} onChange={(e) => update("email", e.target.value)} />
              <TextArea id="booking-comment" name="comment" label="Comentario" optional maxLength={600} placeholder="Cuéntanos brevemente el motivo de tu consulta" value={values.comment} error={errors.comment} onChange={(e) => update("comment", e.target.value)} />
              <ConsentField id="booking-consent" checked={values.consent} error={errors.consent} onChange={(e) => update("consent", e.target.checked)} />
              <Honeypot name="website" value={values.website} onChange={(e) => update("website", e.target.value)} />
              {status !== "idle" && status !== "sending" && <FormError status={status} message={`Hola, quisiera solicitar una cita. ${summary}. Mi nombre es ${values.name}.`} />}
              <div className="flex gap-3">
                <Button variant="outline" aria-label="Volver al paso anterior" onClick={() => goTo(1)} className="px-4"><ArrowLeft aria-hidden className="size-5" /></Button>
                <Button type="submit" disabled={status === "sending"} className="flex-1">
                  {status === "sending" ? <><LoaderCircle aria-hidden className="size-5 animate-spin" /> Enviando…</> : "Solicitar mi cita"}
                </Button>
              </div>
            </>
          )}
        </m.div>
      </form>
    </div>
  );
}
