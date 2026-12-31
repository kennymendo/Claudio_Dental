"use client";

import { ChevronDown, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { countries, getCountry } from "@/lib/countries";
import { cn } from "@/lib/utils";

const flagUrl = (code: string) => `https://flagcdn.com/w40/${code.toLowerCase()}.png`;

export function CountrySelect({
  value,
  onChange,
  id,
}: {
  value: string;
  onChange: (code: string) => void;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const current = getCountry(value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    searchRef.current?.focus();
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const normalize = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const q = normalize(query.trim());
  const qDigits = query.replace(/\D/g, "");
  const filtered = q || qDigits
    ? countries.filter(
        (c) =>
          (q && normalize(c.name).includes(q)) ||
          (qDigits && c.dial.includes(qDigits)) ||
          (q && c.code.toLowerCase().includes(q)),
      )
    : countries;

  const select = (code: string) => {
    onChange(code);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`País: ${current.name}, prefijo +${current.dial}`}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
          if (e.key === "ArrowDown" && !open) setOpen(true);
        }}
        className="flex h-12 min-w-[6.5rem] max-w-[8rem] shrink-0 items-center gap-2 rounded-xl border border-line bg-white px-2.5 text-base outline-none hover:border-lagoon-dark focus:border-petrol"
      >
        <img
          src={flagUrl(current.code)}
          alt=""
          width={24}
          height={16}
          className="h-4 w-6 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
        />
        <span className="font-medium">+{current.dial}</span>
        <ChevronDown aria-hidden className="ml-auto size-4 text-muted" />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-full z-20 mt-1.5 max-h-[18rem] w-[18rem] overflow-hidden rounded-2xl border border-line bg-white shadow-xl"
        >
          <div className="border-b border-line p-2">
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar país o código"
              className="h-9 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-petrol"
            />
          </div>
          <ul className="max-h-[14rem] overflow-y-auto py-1">
            {filtered.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted">Sin resultados</li>
            )}
            {filtered.map((c) => {
              const selected = c.code === value;
              return (
                <li key={c.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => select(c.code)}
                    className={cn(
                      "flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-mist",
                      selected && "bg-mist",
                    )}
                  >
                    <img
                      src={flagUrl(c.code)}
                      alt=""
                      width={24}
                      height={16}
                      className="h-4 w-6 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
                    />
                    <span className="flex-1 truncate">{c.name}</span>
                    <span className="text-muted">+{c.dial}</span>
                    {selected && <Check aria-hidden className="size-4 text-lagoon-dark" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
