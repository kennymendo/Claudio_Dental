import type { Metadata } from "next";
import { SiteShell } from "@/propuestas/propuesta-1-clara/site-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <SiteShell>
    <div className="shell grid min-h-[80svh] content-center justify-items-start pb-16 pt-32">
      <h1 className="title-xl max-w-2xl text-petrol">No encontramos esta página</h1>
      <p className="mt-6 max-w-md text-lg text-muted">Es posible que el enlace haya cambiado. Desde el inicio puedes ver los tratamientos o reservar tu cita.</p>
      <ButtonLink href="/" className="mt-8">Volver al inicio</ButtonLink>
    </div>
    </SiteShell>
  );
}
