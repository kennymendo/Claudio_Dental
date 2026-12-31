import { CalendarDays, CalendarRange, LogOut, Mail, MessageSquareQuote, Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "./actions";

export function AdminHeader({
  title,
  subtitle,
  email,
  active,
  badges,
}: {
  title: string;
  subtitle: string;
  email: string;
  active: "reservas" | "calendario" | "testimonios" | "mensajes";
  badges?: { reservas?: number; testimonios?: number; mensajes?: number };
}) {
  const initials = email.slice(0, 2).toUpperCase();
  const now = new Date();
  const hour = Number(new Intl.DateTimeFormat("es-PE", { hour: "numeric", hour12: false, timeZone: "America/Lima" }).format(now));
  const greeting = hour < 12 ? "Buenos días" : hour < 19 ? "Buenas tardes" : "Buenas noches";
  const formattedDate = new Intl.DateTimeFormat("es-PE", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Lima" }).format(now);

  return (
    <div className="space-y-4">
      {/* Banner de bienvenida */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-petrol via-petrol-deep to-ink p-6 text-white shadow-lg sm:p-7">
        <div aria-hidden className="absolute -right-10 -top-10 size-48 rounded-full bg-lagoon/30 blur-3xl" />
        <div aria-hidden className="absolute -bottom-16 left-1/4 size-56 rounded-full bg-lagoon/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="grid size-14 place-items-center rounded-2xl bg-white/15 text-base font-semibold text-white shadow-inner backdrop-blur-sm ring-1 ring-white/20">
              {initials}
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-medium text-lagoon">
                <Sparkles aria-hidden className="size-3.5" /> {greeting}
              </p>
              <h1 className="text-2xl font-semibold leading-tight sm:text-3xl">{title}</h1>
              <p className="mt-0.5 text-sm capitalize text-white/70">{formattedDate}</p>
            </div>
          </div>
          <form action={logoutAction}>
            <button
              title="Cerrar sesión"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20"
            >
              <LogOut aria-hidden className="size-4" />
              Salir
            </button>
          </form>
        </div>
      </div>

      {/* Tabs */}
      <nav className="flex gap-1.5 rounded-2xl border border-line/60 bg-white/70 p-1.5 shadow-sm backdrop-blur-sm">
        <TabLink
          href="/admin"
          active={active === "reservas"}
          icon={<CalendarDays aria-hidden className="size-4" />}
          label="Reservas"
          badge={badges?.reservas}
        />
        <TabLink
          href="/admin/calendario"
          active={active === "calendario"}
          icon={<CalendarRange aria-hidden className="size-4" />}
          label="Calendario"
        />
        <TabLink
          href="/admin/testimonios"
          active={active === "testimonios"}
          icon={<MessageSquareQuote aria-hidden className="size-4" />}
          label="Testimonios"
          badge={badges?.testimonios}
        />
        <TabLink
          href="/admin/mensajes"
          active={active === "mensajes"}
          icon={<Mail aria-hidden className="size-4" />}
          label="Mensajes"
          badge={badges?.mensajes}
        />
      </nav>
    </div>
  );
}

function TabLink({ href, active, icon, label, badge }: { href: string; active: boolean; icon: ReactNode; label: string; badge?: number }) {
  const hasBadge = badge !== undefined && badge > 0;
  return (
    <Link
      href={href}
      prefetch
      title={label}
      aria-label={hasBadge ? `${label} (${badge} pendientes)` : label}
      className={`group relative flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all sm:px-4 ${
        active
          ? "bg-petrol text-white shadow-md"
          : "text-muted hover:bg-mist hover:text-ink"
      }`}
    >
      {/* En móvil (solo icono) el badge va sobre el icono */}
      <span className="relative inline-flex sm:contents">
        {icon}
        {hasBadge && (
          <span
            aria-hidden
            className={`absolute -right-2 -top-2 grid min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-bold leading-[18px] shadow-sm ring-2 ring-white sm:hidden ${
              active ? "bg-amber-400 text-amber-900" : "bg-red-500 text-white animate-pulse-soft"
            }`}
          >
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </span>
      <span className="hidden sm:inline">{label}</span>
      {/* En escritorio el badge va después del texto */}
      {hasBadge && (
        <span
          aria-hidden
          className={`hidden min-w-[20px] rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold leading-tight sm:inline-block ${
            active ? "bg-white/20 text-white" : "bg-red-500 text-white animate-pulse-soft"
          }`}
        >
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </Link>
  );
}

export function StatCard({
  label,
  value,
  tone = "neutral",
  icon,
  pulse = false,
}: {
  label: string;
  value: number;
  tone?: "neutral" | "amber" | "emerald" | "red" | "slate";
  icon?: ReactNode;
  pulse?: boolean;
}) {
  const toneMap = {
    neutral: {
      bg: "from-white to-mist/40",
      border: "border-line",
      iconBg: "bg-petrol/10 text-petrol",
      number: "text-ink",
    },
    amber: {
      bg: "from-amber-50 to-amber-100/50",
      border: "border-amber-200",
      iconBg: "bg-amber-200/60 text-amber-800",
      number: "text-amber-900",
    },
    emerald: {
      bg: "from-emerald-50 to-emerald-100/50",
      border: "border-emerald-200",
      iconBg: "bg-emerald-200/60 text-emerald-800",
      number: "text-emerald-900",
    },
    red: {
      bg: "from-red-50 to-red-100/50",
      border: "border-red-200",
      iconBg: "bg-red-200/60 text-red-800",
      number: "text-red-900",
    },
    slate: {
      bg: "from-slate-50 to-slate-100/60",
      border: "border-slate-200",
      iconBg: "bg-slate-200/70 text-slate-700",
      number: "text-slate-900",
    },
  };
  const t = toneMap[tone];
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${t.bg} ${t.border}`}
    >
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
          <p className={`mt-1.5 text-3xl font-bold leading-none tracking-tight ${t.number}`}>{value}</p>
        </div>
        {icon && (
          <div className={`grid size-10 place-items-center rounded-xl ${t.iconBg} transition-transform duration-300 group-hover:scale-110 ${pulse && value > 0 ? "animate-pulse-soft" : ""}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
