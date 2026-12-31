import { ArrowUpRight, Info } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { TreatmentIcon } from "@/components/ui/treatment-icon";
import { getTreatment, treatments } from "@/content/treatments";
import { treatmentJsonLd } from "@/lib/seo";
import { bookingHref } from "@/lib/utils";

type Props = PageProps<"/tratamientos/[slug]">;

export const dynamicParams = false;
export const generateStaticParams = () => treatments.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const treatment = getTreatment((await params).slug);
  if (!treatment) return {};
  return {
    title: treatment.name,
    description: `${treatment.summary} Conoce el proceso, cuándo se recomienda y cómo solicitar tu cita.`,
    alternates: { canonical: `/tratamientos/${treatment.slug}` },
  };
}

export default async function TreatmentPage({ params }: Props) {
  const treatment = getTreatment((await params).slug);
  if (!treatment) notFound();

  const related = [
    ...treatments.filter((t) => t !== treatment && t.goals.some((goal) => treatment.goals.includes(goal))),
    ...treatments.filter((t) => t !== treatment && !t.goals.some((goal) => treatment.goals.includes(goal))),
  ].slice(0, 3);

  return (
    <article>
      <JsonLd data={treatmentJsonLd(treatment)} />
      <header className="bg-mist pt-28 lg:pt-32">
        <div className="shell grid gap-10 pb-16 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pb-24">
          <div>
            <nav aria-label="Ruta de navegación" className="text-[0.95rem] text-muted">
              <ol className="flex flex-wrap gap-2">
                <li><Link href="/" className="inline-block py-1 underline-offset-4 hover:underline">Inicio</Link></li>
                <li aria-hidden className="py-1">/</li>
                <li><Link href="/#tratamientos" className="inline-block py-1 underline-offset-4 hover:underline">Tratamientos</Link></li>
              </ol>
            </nav>
            <h1 className="title-xl mt-5 animate-rise text-petrol">{treatment.name}</h1>
            <p className="mt-6 max-w-lg animate-rise text-lg text-muted [animation-delay:120ms]">{treatment.description}</p>
            <ButtonLink href={bookingHref(treatment.slug)} className="mt-8">Reservar esta consulta</ButtonLink>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl rounded-b-[50%_4rem]">
            <Image src={treatment.image} alt={treatment.imageAlt} fill preload sizes="(min-width: 1024px) 50vw, 100vw" style={{ objectPosition: treatment.focus }} className="animate-settle object-cover" />
          </div>
        </div>
      </header>

      <div className="shell section-space grid gap-16 lg:grid-cols-[1fr_1.4fr] lg:gap-24">
        <section aria-labelledby="indications">
          <h2 id="indications" className="title-lg">Cuándo se recomienda</h2>
          <ul className="mt-7 grid gap-4 text-lg">
            {treatment.indications.map((item) => (
              <li key={item} className="flex gap-4 before:mt-2 before:h-2.5 before:w-5 before:shrink-0 before:rounded-b-full before:border-b-3 before:border-lagoon-dark">{item}</li>
            ))}
          </ul>
          <p className="mt-9 flex gap-3 rounded-2xl bg-mist p-5">
            <Info aria-hidden className="mt-1 size-5 shrink-0 text-lagoon-dark" />
            <span><strong className="block">Conviene saber</strong>{treatment.goodToKnow}</span>
          </p>
        </section>
        <section aria-labelledby="process">
          <h2 id="process" className="title-lg">Cómo es el proceso</h2>
          <ol className="mt-7">
            {treatment.steps.map((step, i) => (
              <li key={step.title} className="reveal flex gap-6 border-t border-line py-6 last:border-b">
                <span aria-hidden className="font-display text-4xl leading-none text-lagoon-dark">{i + 1}</span>
                <div>
                  <h3 className="title-md">{step.title}</h3>
                  <p className="mt-1 text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-muted">Información general. No sustituye una consulta: el plan adecuado depende de tu evaluación.</p>
        </section>
      </div>

      <section aria-labelledby="related" className="bg-petrol text-white">
        <div className="shell section-space">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="related" className="title-lg">Otros tratamientos</h2>
            <ButtonLink href={bookingHref(treatment.slug)} variant="accent">Reservar una cita</ButtonLink>
          </div>
          <ul className="mt-9 grid md:grid-cols-3 md:gap-8">
            {related.map((t) => (
              <li key={t.slug}>
                <Link href={`/tratamientos/${t.slug}`} className="group flex h-full items-start gap-4 border-t border-white/25 py-6">
                  <TreatmentIcon slug={t.slug} className="mt-1 size-6 shrink-0 text-lagoon" />
                  <span>
                    <strong className="title-md">{t.name}</strong>
                    <span className="mt-1.5 block text-white/75">{t.summary}</span>
                  </span>
                  <ArrowUpRight aria-hidden className="ml-auto size-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}
