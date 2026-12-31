import type { ComponentProps } from "react";
import { ChevronDown, CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-xl border bg-white px-4 text-base text-ink transition-[border-color,box-shadow] placeholder:text-muted/70 focus:border-lagoon-dark focus:outline-none focus:ring-4 focus:ring-lagoon/25";

const border = (error?: string) => (error ? "border-error" : "border-line hover:border-muted/60");

export function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-error">
      <CircleAlert aria-hidden className="size-4 shrink-0" />
      {children}
    </p>
  );
}

interface Base {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
}

function Label({ id, label, optional }: Base) {
  return (
    <label htmlFor={id} className="mb-1.5 block text-[0.95rem] font-semibold">
      {label} {optional && <span className="font-normal text-muted">(opcional)</span>}
    </label>
  );
}

const describe = ({ id, error }: Base) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

export function TextField({ label, error, optional, className, ...props }: Base & ComponentProps<"input">) {
  const base = { id: props.id, label, error, optional };
  return (
    <div className={className}>
      <Label {...base} />
      <input {...props} {...describe(base)} className={cn(control, border(error), "h-13")} />
      <FieldError id={`${props.id}-error`}>{error}</FieldError>
    </div>
  );
}

export function TextArea({ label, error, optional, className, ...props }: Base & ComponentProps<"textarea">) {
  const base = { id: props.id, label, error, optional };
  return (
    <div className={className}>
      <Label {...base} />
      <textarea rows={3} {...props} {...describe(base)} className={cn(control, border(error), "resize-y py-3")} />
      <FieldError id={`${props.id}-error`}>{error}</FieldError>
    </div>
  );
}

export function SelectField({ label, error, optional, className, children, ...props }: Base & ComponentProps<"select">) {
  const base = { id: props.id, label, error, optional };
  return (
    <div className={className}>
      <Label {...base} />
      <div className="relative">
        <select {...props} {...describe(base)} className={cn(control, border(error), "h-13 appearance-none pr-11")}>{children}</select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
      </div>
      <FieldError id={`${props.id}-error`}>{error}</FieldError>
    </div>
  );
}

export function ConsentField({ id, error, ...props }: { id: string; error?: string } & ComponentProps<"input">) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[0.95rem] text-muted">
        <input
          type="checkbox"
          {...props}
          {...describe({ id, label: "", error })}
          className="mt-0.5 size-5 shrink-0 accent-lagoon-dark"
        />
        <span>
          Autorizo el uso de mis datos para responder a esta solicitud, según el{" "}
          <a href="/aviso-de-privacidad" target="_blank" className="font-semibold text-petrol underline underline-offset-4">
            aviso de privacidad
          </a>
          .
        </span>
      </label>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

/** Campo trampa contra envíos automáticos. */
export function Honeypot(props: ComponentProps<"input">) {
  return (
    <div aria-hidden className="absolute -left-[9999px]">
      <label>
        No completar
        <input type="text" tabIndex={-1} autoComplete="off" {...props} />
      </label>
    </div>
  );
}
