import type { ReactNode } from "react";

export const metadata = {
  title: "Panel administrativo",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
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
    </div>
  );
}
