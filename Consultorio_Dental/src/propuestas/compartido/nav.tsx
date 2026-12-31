"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { navigation } from "@/config/site";
import { bookingHref, cn } from "@/lib/utils";

const links = navigation.filter(({ id }) => id !== "inicio");

export function DesktopNav({ className }: { className: string }) {
  return (
    <nav aria-label="Principal" className="hidden items-center min-[1200px]:flex">
      {links.map(({ id, label }) => (
        <a key={id} href={`#${id}`} className={className}>{label}</a>
      ))}
    </nav>
  );
}

/** Menú a pantalla completa. `base` es la página de la propuesta y su formulario. */
export function MobileMenu({ base, buttonClass, panelClass, linkClass }: { base: string; buttonClass: string; panelClass: string; linkClass: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1200px)");
    const onChange = () => query.matches && close();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} aria-label="Abrir menú" className={cn("grid size-12 place-items-center min-[1200px]:hidden", buttonClass)}>
        <Menu aria-hidden className="size-6" />
      </button>
      <dialog ref={dialog} aria-label="Menú de navegación" className={cn("modal m-0 h-dvh max-h-none w-full max-w-none text-white", panelClass)}>
        <div className="flex min-h-full flex-col px-5 pb-8 pt-4">
          <div className="flex items-center justify-between">
            <Logo light />
            <button type="button" onClick={close} aria-label="Cerrar menú" className="grid size-12 place-items-center">
              <X aria-hidden className="size-6" />
            </button>
          </div>
          <nav aria-label="Principal móvil" className="my-auto py-8">
            <ul>
              {links.map(({ id, label }) => (
                <li key={id}><a href={`#${id}`} onClick={close} className={cn("block py-2 font-display leading-tight", linkClass)}>{label}</a></li>
              ))}
            </ul>
          </nav>
          <ButtonLink href={bookingHref(undefined, undefined, base)} variant="accent" onClick={close} className="w-full">Reservar una cita</ButtonLink>
        </div>
      </dialog>
    </>
  );
}
