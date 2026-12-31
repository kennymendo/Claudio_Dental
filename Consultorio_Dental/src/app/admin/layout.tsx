import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/session";
import { getAdminBadges } from "./badges";
import { LivePoller } from "./live-poller";

export const metadata = {
  title: "Panel administrativo",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const badges = admin ? await getAdminBadges() : { reservas: 0, testimonios: 0, mensajes: 0 };

  return (
    <div className="relative min-h-dvh text-ink">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-mist via-white to-lagoon/5"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[460px] w-[1200px] -translate-x-1/2 rounded-full bg-lagoon/10 blur-[120px]"
      />
      {children}
      {admin && <LivePoller initialCounts={badges} />}
    </div>
  );
}
