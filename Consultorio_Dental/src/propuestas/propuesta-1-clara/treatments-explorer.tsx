"use client";

import { ArrowUpRight } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { TreatmentIcon } from "@/components/ui/treatment-icon";
import { goals, treatments, type GoalId, type Treatment } from "@/content/treatments";
import { bookingHref, cn } from "@/lib/utils";
import { DentalArch } from "./dental-arch";

/** Tarjetas anchas en la cuadrícula completa: 10 tarjetas ocupan 12 celdas exactas. */
const FEATURED = new Set(["ortodoncia", "protesis-dentales"]);

function GoalPicker({ goal, onChange }: { goal: GoalId | null; onChange: (goal: GoalId | null) => void }) {
  const option = (id: GoalId | null, label: string) => (
    <button
      key={label}
      type="button"
      aria-pressed={goal === id}
      onClick={() => onChange(id)}
      className={cn(
        "min-h-12 shrink-0 rounded-full border px-5 text-base font-medium transition-colors duration-300",
        goal === id ? "border-lagoon bg-lagoon text-petrol-deep" : "border-white/30 hover:border-white hover:bg-white/10",
      )}
    >
      {label}
    </button>
  );
  return (
    <div role="group" aria-label="Filtrar tratamientos por necesidad" className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {option(null, "Ver todos")}
      {goals.map(({ id, label }) => option(id, label))}
    </div>
  );
}

function TreatmentCard({ treatment, wide, onOpen }: { treatment: Treatment; wide: boolean; onOpen: () => void }) {
  // El enlace lleva a la página completa; un clic normal abre la vista rápida.
  const handleClick = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onOpen();
  };

  return (
    <article className="group relative flex h-full gap-4 overflow-hidden rounded-2xl bg-white p-3 text-ink sm:min-h-[25rem] sm:flex-col sm:gap-0 sm:rounded-3xl sm:p-0">
      <div className="relative w-24 shrink-0 self-stretch overflow-hidden rounded-xl bg-mist sm:h-52 sm:w-full sm:rounded-none sm:rounded-b-[50%_1.75rem]">
        <Image
          src={treatment.image}
          alt={treatment.imageAlt}
          fill
          sizes={wide ? "(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 96px" : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 96px"}
          style={{ objectPosition: treatment.focus }}
          className="object-cover transition-transform duration-700 ease-soft group-hover:scale-106"
        />
      </div>
      <div className="flex flex-1 flex-col py-1 sm:p-6">
        <h3 className="title-md flex items-center gap-2.5">
          <TreatmentIcon slug={treatment.slug} className="size-6 shrink-0 text-lagoon-dark max-sm:hidden" />
          {treatment.name}
        </h3>
        <p className="mt-1.5 text-[0.95rem] leading-snug text-muted sm:mt-2.5 sm:leading-normal">{treatment.summary}</p>
        <Link
          href={`/tratamientos/${treatment.slug}`}
          onClick={handleClick}
          aria-label={`Conocer más sobre ${treatment.name.toLowerCase()}`}
          className="mt-auto inline-flex items-center gap-1.5 pt-2.5 font-semibold text-lagoon-dark after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-lagoon-dark sm:pt-4"
        >
          Conocer más
          <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}

function QuickView({ treatment, onClose }: { treatment: Treatment; onClose: () => void }) {
  return (
    <div className="grid md:grid-cols-[0.8fr_1fr]">
      <div className="relative min-h-52 md:min-h-full">
        <Image src={treatment.image} alt={treatment.imageAlt} fill sizes="(min-width: 768px) 28rem, 100vw" style={{ objectPosition: treatment.focus }} className="object-cover" />
      </div>
      <div className="p-6 sm:p-10">
        <h2 id="quick-view-title" className="title-lg pr-10">{treatment.name}</h2>
        <p className="mt-4 text-muted">{treatment.description}</p>
        <h3 className="mt-7 font-semibold">Puede ayudarte si tienes</h3>
        <ul className="mt-2 grid gap-1.5 text-muted">
          {treatment.indications.map((item) => (
            <li key={item} className="flex gap-3 before:mt-2.5 before:size-1.5 before:shrink-0 before:rounded-full before:bg-lagoon-dark">{item}</li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={bookingHref(treatment.slug)} onClick={onClose}>Reservar esta consulta</ButtonLink>
          <ButtonLink href={`/tratamientos/${treatment.slug}`} variant="outline" onClick={onClose}>Ver el proceso completo</ButtonLink>
        </div>
      </div>
    </div>
  );
}

export function TreatmentsExplorer() {
  const [goal, setGoal] = useState<GoalId | null>(null);
  const [selected, setSelected] = useState<Treatment | null>(null);
  const [open, setOpen] = useState(false);

  const visible = goal ? treatments.filter((t) => t.goals.includes(goal)) : treatments;
  const hint = goals.find((g) => g.id === goal)?.hint;

  return (
    <>
      <div className="mt-10 grid items-end gap-8 lg:grid-cols-[1fr_21rem] lg:gap-16">
        <div className="min-w-0">
          <GoalPicker goal={goal} onChange={setGoal} />
          <p aria-live="polite" className="mt-5 min-h-7 text-white/80">
            {hint ? `${hint} ${visible.length === 1 ? "1 tratamiento relacionado." : `${visible.length} tratamientos relacionados.`}` : "Mostrando todos los tratamientos."}
          </p>
        </div>
        <DentalArch goal={goal} className="hidden w-full lg:-mt-64 lg:block" />
      </div>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((treatment) => {
            const wide = !goal && FEATURED.has(treatment.slug);
            return (
              <m.li
                key={treatment.slug}
                layout="position"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className={cn(wide && "lg:col-span-2")}
              >
                <TreatmentCard
                  treatment={treatment}
                  wide={wide}
                  onOpen={() => {
                    setSelected(treatment);
                    setOpen(true);
                  }}
                />
              </m.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <Modal open={open} onClose={() => setOpen(false)} labelledBy="quick-view-title">
        {selected && <QuickView treatment={selected} onClose={() => setOpen(false)} />}
      </Modal>
    </>
  );
}
