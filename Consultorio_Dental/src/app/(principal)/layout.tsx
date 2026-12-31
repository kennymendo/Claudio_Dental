import type { ReactNode } from "react";
import { SiteShell } from "@/propuestas/propuesta-1-clara/site-shell";

export default function MainLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
