"use client";

import { useSyncExternalStore } from "react";
import { FieldError } from "@/components/ui/fields";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

const DAYS_SHOWN = 10;

const toIso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const fromIso = (iso: string) => new Date(`${iso}T12:00:00`);

export const isClosed = (iso: string) => site.closedWeekdays.includes(fromIso(iso).getDay());

const format = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("es", options).format(fromIso(iso));

export const formatDate = (iso: string) => format(iso, { weekday: "long", day: "numeric", month: "long" });

const addDays = (iso: string, days: number) => {
  const date = fromIso(iso);
  date.setDate(date.getDate() + days);
  return toIso(date);
};

const subscribe = () => () => {};

/** Fecha local del visitante; vacía en el servidor, porque la página se genera de forma estática. */
const useToday = () => useSyncExternalStore(subscribe, () => toIso(new Date()), () => "");

function upcomingDays(today: string) {
  const days: string[] = [];
  for (let i = 1; days.length < DAYS_SHOWN && i <= 60; i++) {
    const day = addDays(today, i);
    if (!isClosed(day)) days.push(day);
  }
  return days;
}

export function DatePicker({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  const today = useToday();
  const days = today ? upcomingDays(today) : [];

  return (
    <fieldset className="min-w-0" aria-describedby={error ? "date-error" : undefined}>
      <legend className="mb-1.5 text-[0.95rem] font-semibold">¿Qué día prefieres?</legend>
      <div className="no-scrollbar -mx-1 flex min-h-22 scroll-px-1 snap-x gap-2 overflow-x-auto px-1 py-1">
        {days.map((day) => (
          <button
            key={day}
            type="button"
            aria-pressed={value === day}
            onClick={() => onChange(day)}
            className={cn(
              "grid min-w-16 flex-1 shrink-0 snap-start justify-items-center rounded-xl border py-2.5 text-sm capitalize leading-tight transition-colors",
              value === day ? "border-petrol bg-petrol text-white" : "border-line hover:border-lagoon-dark hover:bg-mist",
            )}
          >
            <span>{format(day, { weekday: "short" })}</span>
            <strong className="font-display text-2xl font-semibold leading-none">{format(day, { day: "numeric" })}</strong>
            <span>{format(day, { month: "short" })}</span>
          </button>
        ))}
      </div>
      <label className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.95rem] text-muted">
        O elige otra fecha
        <input
          id="booking-date"
          type="date"
          value={value}
          min={today ? addDays(today, 1) : undefined}
          max={today ? addDays(today, 365) : undefined}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 rounded-xl border border-line px-3 text-base text-ink focus:border-lagoon-dark focus:outline-none focus:ring-4 focus:ring-lagoon/25"
        />
      </label>
      <FieldError id="date-error">{error}</FieldError>
    </fieldset>
  );
}
