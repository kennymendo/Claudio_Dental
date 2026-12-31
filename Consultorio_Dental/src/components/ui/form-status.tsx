import { CircleAlert } from "lucide-react";
import type { SubmitResult } from "@/lib/leads";
import { site } from "@/config/site";
import { telUrl, whatsappUrl } from "@/lib/utils";

const messages: Record<Exclude<SubmitResult["status"], "sent">, { title: string; text: string }> = {
  not_configured: {
    title: "El envío en línea aún no está activado",
    text: "Tu solicitud no se ha enviado ni guardado. El consultorio debe conectar primero la recepción de solicitudes.",
  },
  rate_limited: { title: "Demasiados intentos", text: "Espera unos minutos y vuelve a intentarlo." },
  invalid: { title: "Hay datos por corregir", text: "Revisa los campos y vuelve a enviar el formulario." },
  error: { title: "No pudimos enviar tu solicitud", text: "Tus datos siguen en el formulario. Inténtalo de nuevo en unos minutos." },
};

/** Explica qué ha fallado y ofrece las vías alternativas que estén configuradas. */
export function FormError({ status, message }: { status: keyof typeof messages; message: string }) {
  const { title, text } = messages[status];
  const whatsapp = whatsappUrl(message);
  return (
    <div role="alert" className="rounded-2xl border border-error/30 bg-error/5 p-4">
      <p className="flex items-center gap-2 font-semibold">
        <CircleAlert aria-hidden className="size-5 text-error" />
        {title}
      </p>
      <p className="mt-1 text-[0.95rem] text-muted">{text}</p>
      {(whatsapp || site.phone) && (
        <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-semibold text-lagoon-dark underline underline-offset-4">
          {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer">Enviar por WhatsApp</a>}
          {site.phone && <a href={telUrl(site.phone)}>Llamar al consultorio</a>}
        </p>
      )}
    </div>
  );
}
