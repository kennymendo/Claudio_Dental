"use client";

import { CircleCheck, LoaderCircle } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { submitContact } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { ConsentField, Honeypot, TextArea, TextField } from "@/components/ui/fields";
import { FormError } from "@/components/ui/form-status";
import type { SubmitResult } from "@/lib/leads";
import { useHydrated } from "@/lib/use-hydrated";
import type { ContactInput, FieldErrors } from "@/lib/validation";

/** Las reglas de validación se descargan al interactuar con el formulario, no con la página. */
const loadValidation = () => import("@/lib/validation");

const empty: ContactInput = { name: "", email: "", message: "", consent: false, website: "" };

export function ContactForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<FieldErrors<ContactInput>>({});
  const [status, setStatus] = useState<"idle" | "sending" | SubmitResult["status"]>("idle");
  const hydrated = useHydrated();
  const form = useRef<HTMLFormElement>(null);

  const update = <K extends keyof ContactInput>(key: K, value: ContactInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;
    try {
      const { validateContact } = await loadValidation();
      const found = validateContact(values);
      if (Object.keys(found).length > 0) {
        // flushSync garantiza que los errores ya estén pintados al mover el foco.
        flushSync(() => setErrors(found));
        form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
        return;
      }
      setStatus("sending");
      const result = await submitContact(values);
      setStatus(result.status);
      if (result.status === "sent") setValues(empty);
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="self-start rounded-3xl bg-mist p-8 sm:p-12">
        <CircleCheck aria-hidden strokeWidth={1.5} className="size-12 text-lagoon-dark" />
        <h3 className="title-md mt-4">Mensaje enviado</h3>
        <p className="mt-2 text-muted">Gracias por escribirnos. Te responderemos por correo electrónico.</p>
        <Button variant="outline" className="mt-6" onClick={() => setStatus("idle")}>Escribir otro mensaje</Button>
      </div>
    );
  }

  return (
    <form ref={form} noValidate onSubmit={handleSubmit} onFocus={() => void loadValidation().catch(() => {})} aria-labelledby="contact-form-title" className="relative grid content-start gap-6 rounded-3xl border border-line p-6 sm:p-10">
      <h3 id="contact-form-title" className="title-md">Envíanos un mensaje</h3>
      <TextField id="contact-name" name="name" label="Nombre completo" autoComplete="name" value={values.name} error={errors.name} onChange={(e) => update("name", e.target.value)} />
      <TextField id="contact-email" name="email" type="email" label="Correo electrónico" autoComplete="email" value={values.email} error={errors.email} onChange={(e) => update("email", e.target.value)} />
      <TextArea id="contact-message" name="message" label="Mensaje" rows={5} maxLength={1200} value={values.message} error={errors.message} onChange={(e) => update("message", e.target.value)} />
      <ConsentField id="contact-consent" checked={values.consent} error={errors.consent} onChange={(e) => update("consent", e.target.checked)} />
      <Honeypot name="website" value={values.website} onChange={(e) => update("website", e.target.value)} />
      {status !== "idle" && status !== "sending" && <FormError status={status} message={`Hola, soy ${values.name}. ${values.message}`} />}
      <Button type="submit" disabled={!hydrated || status === "sending"} className="w-full sm:w-auto sm:justify-self-start">
        {status === "sending" ? <><LoaderCircle aria-hidden className="size-5 animate-spin" /> Enviando…</> : "Enviar mensaje"}
      </Button>
    </form>
  );
}
