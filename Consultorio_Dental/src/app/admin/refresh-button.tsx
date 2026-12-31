"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function RefreshButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [spinning, setSpinning] = useState(false);

  const refresh = () => {
    setSpinning(true);
    start(() => {
      router.refresh();
      setTimeout(() => setSpinning(false), 500);
    });
  };

  return (
    <button
      type="button"
      onClick={refresh}
      disabled={pending}
      title="Actualizar"
      className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-medium text-ink shadow-sm transition-all hover:border-petrol/30 hover:bg-mist hover:shadow-md disabled:opacity-60"
    >
      <RefreshCw aria-hidden className={`size-4 ${spinning ? "animate-spin" : ""}`} />
      Actualizar
    </button>
  );
}
