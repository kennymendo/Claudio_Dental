"use client";

import { MoveHorizontal } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";

/** Comparador. Un control deslizante nativo lo hace funcionar con ratón, tacto y teclado. */
export function BeforeAfter({ before, after, label }: { before: ReactNode; after: ReactNode; label: string }) {
  const [position, setPosition] = useState(50);

  return (
    <div
      style={{ "--pos": `${position}%` } as CSSProperties}
      className="relative aspect-[4/3] select-none overflow-hidden rounded-3xl bg-mist has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-lagoon sm:aspect-[16/11]"
    >
      <div className="absolute inset-0">{after}</div>
      <div className="absolute inset-0 [clip-path:inset(0_calc(100%-var(--pos))_0_0)]">{before}</div>
      <span className="absolute left-4 top-4 rounded-full bg-petrol-deep px-3.5 py-1 text-sm font-semibold text-white">Antes</span>
      <span className="absolute right-4 top-4 rounded-full bg-white px-3.5 py-1 text-sm font-semibold text-petrol">Después</span>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-[var(--pos)] w-0.5 -translate-x-1/2 bg-white">
        <span className="absolute left-1/2 top-1/2 grid size-13 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-petrol shadow-lift">
          <MoveHorizontal className="size-5" />
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label={label}
        aria-valuetext={`${position}% de la imagen de antes visible`}
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </div>
  );
}
