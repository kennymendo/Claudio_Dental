import type { ReactNode } from "react";

export const metadata = {
  title: "Panel administrativo",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-mist text-ink">{children}</div>;
}
