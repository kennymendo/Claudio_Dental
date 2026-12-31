import type { ReactNode } from "react";
import { ContactDock } from "@/propuestas/compartido/contact-dock";
import { CookieBanner } from "@/propuestas/compartido/cookie-banner";
import { Footer } from "./footer";
import { Header } from "./header";

/** Marco de la propuesta 1: encabezado, contenido, pie y contacto rápido. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="contenido" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
      <ContactDock />
      <CookieBanner />
    </>
  );
}
