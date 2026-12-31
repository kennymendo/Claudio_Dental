"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { cn } from "@/lib/utils";

const base =
  "group/btn relative isolate inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-(--radius-btn) px-6 py-3 text-base font-semibold leading-tight transition-colors duration-300 active:scale-[0.98] disabled:opacity-60 " +
  // Relleno que sube desde abajo con el borde curvo de la marca.
  "before:absolute before:inset-x-[-10%] before:top-full before:-z-10 before:h-[200%] before:rounded-[50%] before:transition-transform before:duration-500 before:ease-soft hover:before:-translate-y-3/4";

const variants = {
  primary: "bg-petrol text-white before:bg-lagoon hover:text-petrol-deep",
  accent: "bg-lagoon text-petrol-deep before:bg-white",
  outline: "border border-petrol/30 text-petrol before:bg-petrol hover:text-white",
  outlineLight: "border border-white/40 text-white before:bg-white hover:text-petrol-deep",
};

export type ButtonVariant = keyof typeof variants;
type Style = { variant?: ButtonVariant };

export function Button({ variant = "primary", className, type = "button", ...props }: ComponentProps<"button"> & Style) {
  return <button type={type} className={cn(base, variants[variant], className)} {...props} />;
}

export function ButtonLink({ variant = "primary", className, onClick, href, ...props }: ComponentProps<typeof Link> & Style) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    // Si la URL ya coincide con el destino, Next.js no re-navega: forzamos el scroll al ancla.
    const target = typeof href === "string" ? href : "";
    const hashIndex = target.indexOf("#");
    if (hashIndex < 0) return;
    const id = target.slice(hashIndex + 1);
    const pathPart = target.slice(0, hashIndex) || "/";
    if (typeof window === "undefined") return;
    if (window.location.pathname !== pathPart && pathPart !== "/") return;
    const element = document.getElementById(id);
    if (!element) return;
    event.preventDefault();
    element.scrollIntoView({ behavior: "smooth", block: "start" });
    if (window.location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
  };
  return <Link href={href} onClick={handleClick} className={cn(base, variants[variant], className)} {...props} />;
}
