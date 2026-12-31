import type { ReactNode } from "react";
import { Pending } from "@/components/ui/notes";
import { fullAddress, site } from "@/config/site";
import { telUrl, whatsappUrl } from "@/lib/utils";

/** Datos de contacto listos para mostrar; los que faltan aparecen como pendientes. */
export function contactFacts(light?: boolean): { id: string; label: string; value: ReactNode }[] {
  const link = "underline decoration-1 underline-offset-4 hover:decoration-2";
  const whatsapp = whatsappUrl("Hola, tengo una consulta.");
  const pending = <Pending light={light} />;
  return [
    { id: "phone", label: "Teléfono", value: site.phone ? <a href={telUrl(site.phone)} className={link}>{site.phone}</a> : pending },
    { id: "whatsapp", label: "WhatsApp", value: whatsapp ? <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={link}>Iniciar conversación</a> : pending },
    { id: "email", label: "Correo electrónico", value: site.email ? <a href={`mailto:${site.email}`} className={link}>{site.email}</a> : pending },
    { id: "address", label: "Dirección", value: fullAddress ?? pending },
    { id: "hours", label: "Horarios de atención", value: site.hours ? site.hours.map((h) => <span key={h.days} className="block">{h.days}: {h.time}</span>) : pending },
  ];
}
