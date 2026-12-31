"use client";

import { ArrowLeft, ArrowRight, Star, UserRound } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { testimonials, type Testimonial } from "@/content/testimonials";
import { cn } from "@/lib/utils";

function TestimonialCard({ item }: { item: Testimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-3xl border border-line bg-white p-7 sm:p-9">
      <div className="flex min-h-7 items-center justify-between gap-3">
        <span role="img" aria-label={`${item.rating} de 5 estrellas${item.demo ? " (ejemplo)" : ""}`} className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} aria-hidden className={cn("size-5", n <= item.rating ? "fill-lagoon text-lagoon" : "text-line")} />
          ))}
        </span>
        {item.demo && <span className="rounded-full bg-mist px-3 py-1 text-sm font-semibold text-muted">Ejemplo</span>}
      </div>
      <blockquote className="mt-6 font-display text-[1.45rem] leading-snug sm:text-[1.65rem]">{item.quote}</blockquote>
      <figcaption className="mt-auto flex items-center gap-3.5 pt-8">
        <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-mist text-muted">
          {item.photo ? <Image src={item.photo} alt="" fill sizes="48px" className="object-cover" /> : <UserRound aria-hidden className="size-5" />}
        </span>
        <span>
          <strong className="block font-semibold">{item.name ?? (item.demo ? "Nombre del paciente" : "Paciente del consultorio")}</strong>
          <span className="text-[0.95rem] text-muted">{item.treatment}</span>
        </span>
      </figcaption>
    </figure>
  );
}

const arrow = "grid size-13 place-items-center rounded-full border border-petrol/30 text-petrol transition-colors enabled:hover:bg-petrol enabled:hover:text-white disabled:opacity-35";

/** Carrusel sobre scroll nativo: conserva el gesto táctil, la inercia y el teclado. */
export function TestimonialsCarousel({ heading, items = testimonials }: { heading: ReactNode; items?: Testimonial[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => {
      const max = element.scrollWidth - element.clientWidth;
      setEdges({ start: element.scrollLeft < 8, end: element.scrollLeft > max - 8 });
    };
    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const move = (direction: 1 | -1) => {
    const element = track.current;
    const card = element?.firstElementChild as HTMLElement | null;
    if (element && card) element.scrollBy({ left: direction * (card.offsetWidth + 20), behavior: "smooth" });
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        {heading}
        <div className="flex gap-2.5">
          <button type="button" aria-label="Testimonio anterior" disabled={edges.start} onClick={() => move(-1)} className={arrow}><ArrowLeft aria-hidden className="size-5" /></button>
          <button type="button" aria-label="Testimonio siguiente" disabled={edges.end} onClick={() => move(1)} className={arrow}><ArrowRight aria-hidden className="size-5" /></button>
        </div>
      </div>
      <ul
        ref={track}
        tabIndex={0}
        aria-label="Testimonios"
        className="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:scroll-px-0 sm:px-0"
      >
        {items.map((item) => (
          <li key={item.id} className="w-[84vw] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/2.4)]">
            <TestimonialCard item={item} />
          </li>
        ))}
      </ul>
    </>
  );
}
