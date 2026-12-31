import { FileText, ShieldCheck, Stethoscope } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { treatments } from "@/content/treatments";
import { bookingHref } from "@/lib/utils";

const trust = [
  { icon: FileText, title: "Plan por escrito", text: "Opciones y costos antes de empezar" },
  { icon: ShieldCheck, title: "Instrumental esterilizado", text: "Preparado para cada paciente" },
  { icon: Stethoscope, title: `${treatments.length} tratamientos`, text: "Coordinados en un solo lugar" },
];

const firstVisit = ["Conversamos", "Revisamos", "Tú decides"];

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

export function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-title" className="relative bg-[#eceeef]">
      <div className="relative flex flex-col overflow-hidden lg:min-h-[min(50rem,calc(100svh-7rem))] lg:justify-center">
        <div className="shell relative z-10 pb-8 pt-28 sm:pt-36 short:pb-16 short:pt-20 lg:pb-32 lg:pt-28">
          <div className="max-w-xl short:max-w-[25rem] lg:max-w-[31rem] xl:max-w-[34rem]">
            <h1 id="hero-title" className="title-xl animate-rise text-petrol short:text-[2.35rem] lg:text-[clamp(3.25rem,4.9vw,4.75rem)]">
              Tu sonrisa, en manos que explican cada paso
            </h1>
            <p className="mt-6 max-w-md animate-rise text-lg text-muted sm:text-xl short:mt-4 short:text-base lg:text-xl" style={delay(120)}>
              Odontología integral con un diagnóstico claro, tecnología actual y un plan que entiendes antes de empezar.
            </p>
            <div className="mt-8 flex animate-rise flex-col gap-3 short:mt-5 sm:flex-row" style={delay(220)}>
              <ButtonLink href={bookingHref()} className="px-7 short:whitespace-nowrap short:px-4 short:text-[0.95rem]">Reserva tu cita</ButtonLink>
              <ButtonLink href="/#tratamientos" variant="outline" className="px-7 short:whitespace-nowrap short:px-4 short:text-[0.95rem]">Conoce nuestros tratamientos</ButtonLink>
            </div>
          </div>
        </div>

        {/* La pared de la foto se funde con el fondo para que titular e imagen compartan un mismo espacio. */}
        <div className="relative h-[25rem] sm:h-[32rem] hero-photo short:absolute short:bottom-0 short:right-0 short:top-10 short:h-auto short:w-[52%] lg:absolute lg:bottom-0 lg:right-0 lg:top-16 lg:h-auto lg:w-[66%]">
          <Image
            src="/images/hero.jpg"
            alt="Odontólogo explicando un tratamiento a una paciente con una tableta"
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 66vw, 100vw"
            className="animate-settle object-cover object-[52%_30%] max-lg:[mask-image:linear-gradient(to_bottom,transparent,#000_18%)] short:object-[0%_20%] short:[mask-image:none] lg:object-[12%_30%]"
          />
        </div>

        <div className="absolute bottom-20 right-5 short:hidden z-10 animate-rise rounded-2xl bg-white/90 p-4 shadow-lift backdrop-blur-md sm:right-8 lg:bottom-28 lg:right-12 lg:p-5" style={delay(500)}>
          <p className="text-[0.95rem] font-semibold">Así es tu primera visita</p>
          <ol className="mt-3 flex items-center gap-2 text-sm text-muted">
            {firstVisit.map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                {index > 0 && <span aria-hidden className="h-px w-3 bg-lagoon-dark sm:w-6" />}
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Curva de la sonrisa: une la portada con la franja de confianza. */}
      <div className="relative z-10 -mt-12 text-petrol lg:-mt-20">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden className="block h-12 w-full lg:h-20">
          <path d="M0 0C360 96 1080 96 1440 0V81H0Z" fill="currentColor" />
        </svg>
        <div className="-mt-px bg-petrol text-white">
          <ul className="shell grid gap-6 pb-12 pt-6 md:grid-cols-3 md:gap-10 lg:pb-14">
            {trust.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-center gap-4">
                <Icon aria-hidden strokeWidth={1.5} className="size-8 shrink-0 text-lagoon" />
                <span>
                  <strong className="block font-display text-xl font-medium leading-tight">{title}</strong>
                  <span className="text-[0.95rem] text-white/75">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
