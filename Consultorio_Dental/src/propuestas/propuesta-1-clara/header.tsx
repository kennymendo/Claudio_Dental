"use client";

import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { TreatmentIcon } from "@/components/ui/treatment-icon";
import { navigation, site } from "@/config/site";
import { treatments } from "@/content/treatments";
import { useScrolled } from "@/lib/use-scrolled";
import { bookingHref, cn } from "@/lib/utils";

/** Sección que cruza el centro de la pantalla. */
function useActiveSection(pathname: string) {
  const [active, setActive] = useState<string>("inicio");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    navigation.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [pathname]);
  return pathname === "/" ? active : pathname.startsWith("/tratamientos") ? "tratamientos" : "";
}

function TreatmentsMenu({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);

  return (
    <div
      ref={container}
      className="relative flex items-center"
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
      onBlur={(e) => !container.current?.contains(e.relatedTarget) && close()}
      onKeyDown={(e) => e.key === "Escape" && close()}
    >
      <NavLink id="tratamientos" label="Tratamientos" active={active} onClick={close} className="pr-1" />
      <button
        type="button"
        aria-expanded={open}
        aria-controls="menu-tratamientos"
        aria-label="Ver lista de tratamientos"
        onClick={() => setOpen((value) => !value)}
        className="grid h-11 w-7 place-items-center rounded-full"
      >
        <ChevronDown aria-hidden className={cn("size-4 transition-transform duration-300", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            id="menu-tratamientos"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.22 }}
            className="absolute left-1/2 top-full w-[34rem] -translate-x-1/2 pt-3"
          >
            <ul className="grid grid-cols-2 gap-1 rounded-3xl border border-line bg-white p-3 shadow-lift">
              {treatments.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/tratamientos/${t.slug}`}
                    onClick={close}
                    className="flex items-center gap-3 rounded-2xl p-3 text-[0.95rem] font-medium transition-colors hover:bg-mist"
                  >
                    <TreatmentIcon slug={t.slug} className="size-5 text-lagoon-dark" />
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavLink({ id, label, active, className, onClick }: { id: string; label: string; active: boolean; className?: string; onClick?: () => void }) {
  return (
    <Link
      href={`/#${id}`}
      onClick={onClick}
      aria-current={active ? "location" : undefined}
      className={cn("group flex h-11 items-center px-2.5 text-[0.95rem] font-medium", className)}
    >
      <span className="relative py-1">
        {label}
        <span
          aria-hidden
          className={cn(
            "absolute inset-x-0 -bottom-0.5 h-1.5 origin-center rounded-b-full border-b-2 border-lagoon-dark transition-transform duration-300 ease-soft group-hover:scale-x-100",
            active ? "scale-x-100" : "scale-x-0",
          )}
        />
      </span>
    </Link>
  );
}

function MobileMenu({ active }: { active: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  // Si la ventana crece hasta el diseño de escritorio, el menú móvil no debe quedar abierto.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1200px)");
    const onChange = () => query.matches && close();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label="Abrir menú"
        className="grid size-12 place-items-center rounded-full border border-line bg-white min-[1200px]:hidden"
      >
        <Menu aria-hidden className="size-5" />
      </button>
      <dialog
        ref={dialog}
        aria-label="Menú de navegación"
        className="modal m-0 h-dvh max-h-none w-full max-w-none bg-petrol-deep text-white"
      >
        <div className="flex min-h-full flex-col px-5 pb-8 pt-4">
          <div className="flex items-center justify-between">
            <Logo light />
            <button type="button" onClick={close} aria-label="Cerrar menú" className="grid size-12 place-items-center rounded-full border border-white/30">
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <nav aria-label="Principal móvil" className="my-auto py-8">
            <ul>
              {navigation.map(({ id, label }) => (
                <li key={id}>
                  <Link
                    href={`/#${id}`}
                    onClick={close}
                    aria-current={active === id ? "location" : undefined}
                    className="flex items-center justify-between py-2 font-display text-[2rem] leading-tight aria-[current]:text-lagoon"
                  >
                    {label}
                    <ArrowRight aria-hidden className="size-5 opacity-50" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ButtonLink href={bookingHref()} variant="accent" onClick={close} className="w-full">
            Reservar una cita
          </ButtonLink>
        </div>
      </dialog>
    </>
  );
}

export function Header() {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const active = useActiveSection(pathname);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-500",
        scrolled ? "bg-white shadow-[0_1px_0_var(--color-line)]" : "bg-transparent",
      )}
    >
      <div className={cn("shell flex items-center justify-between gap-4 transition-[height] duration-500 ease-soft", scrolled ? "h-18 short:h-15" : "h-20 short:h-16 lg:h-24")}>
        <Link href="/#inicio" aria-label={`${site.name}, ir al inicio`} className="text-petrol">
          <Logo />
        </Link>
        <nav aria-label="Principal" className="hidden items-center min-[1200px]:flex">
          {navigation.map(({ id, label }) =>
            id === "tratamientos" ? (
              <TreatmentsMenu key={id} active={active === id} />
            ) : (
              <NavLink key={id} id={id} label={label} active={active === id} />
            ),
          )}
        </nav>
        <div className="flex items-center gap-2">
          <ButtonLink href={bookingHref()} className="max-sm:hidden">
            Reservar una cita
          </ButtonLink>
          <MobileMenu active={active} />
        </div>
      </div>
    </header>
  );
}
