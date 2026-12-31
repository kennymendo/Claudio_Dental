import { site } from "@/config/site";

export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");

/** Enlace de WhatsApp con mensaje, o `null` si el consultorio aún no tiene número configurado. */
export const whatsappUrl = (message: string) =>
  site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}` : null;

export const telUrl = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** Enlace a la reserva con el tratamiento (y el especialista) ya elegidos. `base` es la página que contiene el formulario. */
export function bookingHref(treatment?: string, specialist?: string, base = "/") {
  const params = new URLSearchParams();
  if (treatment) params.set("tratamiento", treatment);
  if (specialist) params.set("especialista", specialist);
  const query = params.toString();
  return `${base}${query ? `?${query}` : ""}#reservar`;
}
