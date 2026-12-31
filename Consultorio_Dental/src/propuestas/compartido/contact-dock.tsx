"use client";

import { X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandIcon } from "@/components/ui/brand-icons";
import { ButtonLink } from "@/components/ui/button";
import { bookingHref, cn, whatsappUrl } from "@/lib/utils";

const topics = [
  { label: "Quiero reservar una cita", message: "Hola, quisiera reservar una cita." },
  { label: "Tengo una consulta sobre un tratamiento", message: "Hola, tengo una consulta sobre un tratamiento." },
  { label: "Quisiera conocer precios", message: "Hola, quisiera información sobre precios." },
];

/** Acceso permanente a WhatsApp. En móvil se integra en una barra con el botón de reserva. */
export function ContactDock() {
  const pathname = usePathname();
  // Cada propuesta de diseño tiene su propio formulario en la misma página.
  const booking = bookingHref(undefined, undefined, pathname.startsWith("/propuesta-") ? pathname : "/");
  const [open, setOpen] = useState(false);
  const [formVisible, setFormVisible] = useState(false);

  // En pantallas pequeñas tapa el formulario: se retira mientras está en pantalla.
  useEffect(() => {
    const form = document.getElementById("reservar");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting), { rootMargin: "-20% 0px -20% 0px" });
    observer.observe(form);
    return () => {
      observer.disconnect();
      setFormVisible(false);
    };
  }, [pathname]);

  return (
    <aside
      aria-label="Contacto rápido"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      className={cn(
        "contact-dock fixed inset-x-0 bottom-0 z-30 transition-transform duration-500 ease-soft sm:inset-x-auto sm:bottom-6 sm:right-6 short:bottom-3 short:right-3 lg:translate-y-0",
        formVisible && !open && "translate-y-[calc(100%+5rem)]",
      )}
    >
      <AnimatePresence>
        {open && (
          <m.div
            id="panel-whatsapp"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25 }}
            className="absolute bottom-full right-0 m-3 w-[calc(100%-1.5rem)] rounded-3xl border border-line bg-white p-5 shadow-lift sm:mx-0 sm:w-88"
          >
            <p className="title-md">¿En qué podemos ayudarte?</p>
            {whatsappUrl("") ? (
              <ul className="mt-3 grid gap-2">
                {topics.map(({ label, message }) => (
                  <li key={label}>
                    <a
                      href={whatsappUrl(message)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpen(false)}
                      className="block rounded-2xl bg-mist px-4 py-3 text-[0.95rem] font-medium transition-colors hover:bg-petrol hover:text-white"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <p className="mt-2 text-[0.95rem] text-muted">
                  El WhatsApp del consultorio está pendiente de configurar. Mientras tanto, puedes usar el formulario de citas.
                </p>
                <ButtonLink href={booking} onClick={() => setOpen(false)} className="mt-4 w-full">
                  Ir al formulario
                </ButtonLink>
              </>
            )}
          </m.div>
        )}
      </AnimatePresence>
      <div className="contact-bar flex gap-2 border-t border-line bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:border-0 sm:bg-transparent sm:p-0">
        <ButtonLink href={booking} className="flex-1 sm:hidden">
          Reservar una cita
        </ButtonLink>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="panel-whatsapp"
          aria-label={open ? "Cerrar WhatsApp" : "Escribir por WhatsApp"}
          onClick={() => setOpen((value) => !value)}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-[#0f7a4a] text-white transition-transform duration-300 hover:scale-105 sm:size-13 sm:shadow-lift lg:size-15"
        >
          {open ? <X aria-hidden className="size-6" /> : <BrandIcon name="whatsapp" className="size-6 sm:size-7" />}
        </button>
      </div>
    </aside>
  );
}
