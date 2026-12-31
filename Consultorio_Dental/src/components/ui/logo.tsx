import { logo } from "@/config/brand";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

interface Props {
  className?: string;
  /** Versión para fondos oscuros. */
  light?: boolean;
}

export function LogoMark({ className, light }: Props) {
  return (
    <svg viewBox={logo.viewBox} aria-hidden className={className}>
      <path d={logo.tooth.join("")} fill={light ? logo.blueOnDark : logo.blue} />
      <path d={logo.smile.join("")} fill={light ? logo.cyanOnDark : logo.cyan} />
    </svg>
  );
}

/** Símbolo y nombre: la primera palabra ("CR") lleva el peso de la marca. */
export function Logo({ className, light }: Props) {
  const [initials, ...rest] = site.name.split(" ");
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark light={light} className="h-11 w-auto" />
      <span className="whitespace-nowrap font-[family-name:var(--font-ysabeau)] text-[1.75rem] leading-none">
        <strong className={cn("font-bold", light ? "text-white" : "text-[#025b97]")}>{initials}</strong>{" "}
        <span className={cn("tracking-[0.06em]", light ? "text-lagoon" : "text-[#025b97]")}>{rest.join(" ")}</span>
      </span>
    </span>
  );
}
