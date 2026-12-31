"use client";

import * as m from "motion/react-m";
import Image from "next/image";
import { useState } from "react";
import { DemoNote } from "@/components/ui/notes";
import { clinicalCases, demoCases } from "@/content/cases";
import { cn } from "@/lib/utils";
import { BeforeAfter } from "./before-after";
import { SmileArt } from "./smile-art";

const photo = (src: string, alt: string) => (
  <Image src={src} alt={alt} fill draggable={false} sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
);

const isDemo = clinicalCases.length === 0;

/** Muestra casos reales si existen; si no, ilustraciones identificadas como demostración. */
const items = isDemo
  ? demoCases.map((item) => ({
      ...item,
      before: <SmileArt kind={item.id} stage="before" />,
      after: <SmileArt kind={item.id} stage="after" />,
    }))
  : clinicalCases.map((item) => ({
      id: item.id,
      title: item.title,
      description: `${item.treatment}. ${item.description}`,
      before: photo(item.before, `Antes: ${item.title}`),
      after: photo(item.after, `Después: ${item.title}`),
    }));

export function CasesViewer() {
  const [index, setIndex] = useState(0);
  const current = items[index];

  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
      <m.div key={current.id} initial={{ opacity: 0.2 }} animate={{ opacity: 1 }}>
        <BeforeAfter before={current.before} after={current.after} label={`Comparar antes y después: ${current.title}`} />
      </m.div>
      <div className="flex flex-col lg:justify-center">
        {isDemo && (
          <p className="mb-5 self-start rounded-full bg-petrol px-4 py-1.5 text-sm font-semibold text-white">Ilustración de demostración</p>
        )}
        <div role="group" aria-label="Elegir caso">
          {items.map((item, i) => {
            const active = i === index;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setIndex(i)}
                className="block w-full border-t border-line py-5 text-left last:border-b"
              >
                <span className={cn("title-md flex items-center gap-3 transition-colors", active ? "text-petrol" : "text-muted hover:text-petrol")}>
                  <span aria-hidden className={cn("h-2.5 rounded-b-full border-b-3 border-lagoon-dark transition-[width] duration-500 ease-soft", active ? "w-7" : "w-0")} />
                  {item.title}
                </span>
                <span className={cn("grid transition-[grid-template-rows] duration-500 ease-soft", active ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <span className="overflow-hidden text-muted"><span className="block pt-2">{item.description}</span></span>
                </span>
              </button>
            );
          })}
        </div>
        {isDemo && <DemoNote className="mt-6">Estos dibujos solo muestran cómo funciona el comparador. No representan resultados clínicos ni una promesa de resultado.</DemoNote>}
      </div>
    </div>
  );
}
