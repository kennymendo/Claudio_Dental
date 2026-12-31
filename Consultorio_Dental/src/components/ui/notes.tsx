import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Aviso visible de que un contenido es de demostración o referencial. */
export function DemoNote({ children, light, className }: { children: ReactNode; light?: boolean; className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 text-sm", light ? "text-white/80" : "text-muted", className)}>
      <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

/** Marca un dato que el consultorio aún no ha facilitado. */
export function Pending({ children = "Por confirmar", light }: { children?: ReactNode; light?: boolean }) {
  return (
    <span className={cn("border-b border-dashed", light ? "border-white/40 text-white/75" : "border-muted/50 text-muted")}>
      {children}
    </span>
  );
}
