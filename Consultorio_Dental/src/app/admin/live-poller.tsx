"use client";

import { Bell, BellOff, CalendarDays, Mail, MessageSquareQuote, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface Counts {
  reservas: number;
  testimonios: number;
  mensajes: number;
}

interface ToastInfo {
  id: number;
  type: "reservas" | "testimonios" | "mensajes";
  delta: number;
}

const LABELS: Record<ToastInfo["type"], { title: string; icon: React.ReactNode; href: string }> = {
  reservas: {
    title: "nueva reserva",
    icon: <CalendarDays aria-hidden className="size-4" />,
    href: "/admin",
  },
  testimonios: {
    title: "nuevo testimonio",
    icon: <MessageSquareQuote aria-hidden className="size-4" />,
    href: "/admin/testimonios",
  },
  mensajes: {
    title: "nuevo mensaje",
    icon: <Mail aria-hidden className="size-4" />,
    href: "/admin/mensajes",
  },
};

const POLL_INTERVAL = 15_000; // 15 segundos
const STORAGE_KEY = "clinica_admin_notifications_enabled";

export function LivePoller({ initialCounts }: { initialCounts: Counts }) {
  const router = useRouter();
  const [toasts, setToasts] = useState<ToastInfo[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const lastRef = useRef<Counts>(initialCounts);
  const nextIdRef = useRef(1);

  // Al montar, revisar permisos de notificación y preferencia guardada
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "true" && Notification.permission === "granted") {
      setNotificationsEnabled(true);
    } else if (Notification.permission === "default" && !saved) {
      setShowBanner(true);
    }
  }, []);

  // Polling cada 15s
  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch("/api/admin/pending-count", { cache: "no-store" });
        if (!res.ok) return;
        const data: Counts = await res.json();
        const prev = lastRef.current;
        const additions: ToastInfo[] = [];
        (["reservas", "testimonios", "mensajes"] as const).forEach((type) => {
          const delta = data[type] - prev[type];
          if (delta > 0) {
            additions.push({ id: nextIdRef.current++, type, delta });
          }
        });
        if (additions.length > 0) {
          setToasts((current) => [...additions, ...current].slice(0, 5));
          router.refresh();
          // Browser notification + sound
          if (notificationsEnabled && "Notification" in window && Notification.permission === "granted") {
            additions.forEach((t) => {
              const label = LABELS[t.type];
              new Notification(`CR DENT · ${t.delta} ${label.title}${t.delta > 1 ? "s" : ""}`, {
                body: "Click para abrir el panel",
                icon: "/icon.svg",
                tag: t.type,
              });
            });
            try {
              playChime();
            } catch { /* no bloquea */ }
          }
        }
        lastRef.current = data;
      } catch {
        /* silencioso: la red puede fallar puntualmente */
      }
    };
    const id = window.setInterval(check, POLL_INTERVAL);
    return () => window.clearInterval(id);
  }, [notificationsEnabled, router]);

  const dismissToast = (id: number) => setToasts((t) => t.filter((x) => x.id !== id));

  const requestPermission = async () => {
    if (!("Notification" in window)) return;
    const result = await Notification.requestPermission();
    const granted = result === "granted";
    setNotificationsEnabled(granted);
    localStorage.setItem(STORAGE_KEY, String(granted));
    setShowBanner(false);
  };

  const disableNotifications = () => {
    setNotificationsEnabled(false);
    localStorage.setItem(STORAGE_KEY, "false");
  };

  return (
    <>
      {/* Banner de permiso */}
      {showBanner && (
        <div className="fixed left-1/2 top-4 z-50 flex max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border border-line/60 bg-white p-3 pr-2 shadow-xl animate-fade-in-up">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-lagoon/15 text-lagoon-dark">
            <Bell aria-hidden className="size-5" />
          </div>
          <div className="flex-1 text-sm">
            <p className="font-semibold text-ink">Activar notificaciones</p>
            <p className="text-xs text-muted">Recibe un aviso cuando llegue una reserva nueva.</p>
          </div>
          <button
            onClick={requestPermission}
            className="rounded-lg bg-petrol px-3 py-1.5 text-xs font-semibold text-white hover:bg-petrol-deep"
          >
            Activar
          </button>
          <button
            onClick={() => { localStorage.setItem(STORAGE_KEY, "false"); setShowBanner(false); }}
            aria-label="Cerrar"
            className="grid size-8 place-items-center rounded-lg text-muted hover:bg-mist"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      )}

      {/* Botón flotante para activar/desactivar notificaciones */}
      <button
        onClick={notificationsEnabled ? disableNotifications : requestPermission}
        title={notificationsEnabled ? "Desactivar notificaciones" : "Activar notificaciones del navegador"}
        className={`fixed bottom-6 right-6 z-40 grid size-12 place-items-center rounded-full shadow-lg transition-all hover:scale-105 ${
          notificationsEnabled
            ? "bg-petrol text-white hover:bg-petrol-deep"
            : "bg-white text-muted ring-1 ring-line hover:text-ink"
        }`}
      >
        {notificationsEnabled ? <Bell aria-hidden className="size-5" /> : <BellOff aria-hidden className="size-5" />}
      </button>

      {/* Toasts de notificación */}
      <div className="fixed bottom-20 right-6 z-50 flex max-w-sm flex-col gap-2">
        {toasts.map((t) => {
          const label = LABELS[t.type];
          return (
            <a
              key={t.id}
              href={label.href}
              onClick={() => dismissToast(t.id)}
              className="group flex items-center gap-3 rounded-2xl border border-line/60 bg-white p-3 pr-2 shadow-xl transition-all animate-fade-in-up hover:border-petrol/30 hover:shadow-2xl"
            >
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                {label.icon}
              </div>
              <div className="flex-1 text-sm">
                <p className="font-semibold text-ink">
                  {t.delta} {label.title}{t.delta > 1 ? "s" : ""}
                </p>
                <p className="text-xs text-muted">Click para abrir</p>
              </div>
              <button
                onClick={(e) => { e.preventDefault(); dismissToast(t.id); }}
                aria-label="Cerrar"
                className="grid size-8 place-items-center rounded-lg text-muted hover:bg-mist"
              >
                <X aria-hidden className="size-4" />
              </button>
            </a>
          );
        })}
      </div>
    </>
  );
}

/** Sonido suave sintetizado con Web Audio (sin archivos externos). */
function playChime() {
  if (typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
  osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12); // E6
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.5);
  setTimeout(() => ctx.close(), 600);
}
