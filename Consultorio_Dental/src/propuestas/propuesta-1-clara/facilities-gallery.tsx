"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import { useState } from "react";
import { facilities } from "@/content/clinic";
import { cn } from "@/lib/utils";

/** Recorrido por las instalaciones: la imagen principal cambia con las miniaturas. */
export function FacilitiesGallery() {
  const [index, setIndex] = useState(0);
  const current = facilities[index];

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-mist lg:aspect-[16/11]">
        <AnimatePresence initial={false}>
          <m.div key={current.src} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-0">
            <Image src={current.src} alt={current.alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
          </m.div>
        </AnimatePresence>
        <p aria-live="polite" className="absolute bottom-4 left-4 rounded-full bg-white px-4 py-1.5 text-sm font-semibold">{current.label}</p>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-3">
        {facilities.map((item, i) => (
          <button
            key={item.src}
            type="button"
            aria-label={`Ver ${item.label.toLowerCase()}`}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className={cn("relative aspect-[4/3] overflow-hidden rounded-xl transition-opacity sm:rounded-2xl", i === index ? "ring-3 ring-lagoon ring-offset-2" : "opacity-70 hover:opacity-100")}
          >
            <Image src={item.src} alt="" fill sizes="(min-width: 1024px) 14vw, 25vw" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
