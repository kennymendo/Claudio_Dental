import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { LogoMark } from "@/components/ui/logo";
import { DemoNote, Pending } from "@/components/ui/notes";
import { SectionHeading } from "@/components/ui/section-heading";
import { specialists, type Specialist } from "@/content/specialists";
import { bookingHref } from "@/lib/utils";

function Profile({ person }: { person: Specialist }) {
  return (
    <article className="flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl rounded-b-[50%_4rem] bg-mist">
        {person.photo ? (
          <Image src={person.photo} alt={person.name ?? person.specialty} fill sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 75vw" className="object-cover" />
        ) : (
          <div className="grid h-full place-content-center justify-items-center gap-4">
            <LogoMark className="w-28 opacity-30" />
            <span className="text-sm font-medium text-muted">Fotografía pendiente</span>
          </div>
        )}
      </div>
      <h3 className="title-md mt-5">{person.name ?? <Pending>Nombre del especialista</Pending>}</h3>
      <p className="mt-1.5 font-semibold text-lagoon-dark">{person.specialty}</p>
      <dl className="mt-3 grid gap-1 text-[0.95rem] text-muted">
        <div className="flex gap-1.5"><dt>Experiencia:</dt><dd>{person.experience ?? <Pending />}</dd></div>
        <div className="flex gap-1.5"><dt>Registro:</dt><dd>{person.license ?? <Pending />}</dd></div>
      </dl>
      <p className="mb-5 mt-3 text-[0.95rem] text-muted">
        {person.bio ?? "Espacio para su presentación: formación, enfoque de trabajo y tipo de casos que atiende."}
      </p>
      <ButtonLink
        href={bookingHref(person.treatmentSlug, person.name ?? person.specialty)}
        variant="outline"
        aria-label={`Solicitar cita: ${person.name ?? person.specialty}`}
        className="mt-auto self-start"
      >
        Solicitar cita
      </ButtonLink>
    </article>
  );
}

export function Specialists() {
  const incomplete = specialists.some((person) => !person.name);
  return (
    <section id="especialistas" aria-labelledby="specialists-title" className="section-space">
      <div className="shell">
        <SectionHeading id="specialists-title" title="Conoce a quien te va a atender">
          Cada área está a cargo de un profesional dedicado, y todos comparten tu mismo plan de tratamiento.
        </SectionHeading>
        <ul className="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-7 sm:gap-y-14 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {specialists.map((person) => (
            <li key={person.id} className="w-[76vw] max-w-80 shrink-0 snap-start sm:w-auto sm:max-w-none">
              <Profile person={person} />
            </li>
          ))}
        </ul>
        {incomplete && <DemoNote className="mt-10">Perfiles en preparación. Se publicarán con los datos verificados de cada profesional.</DemoNote>}
      </div>
    </section>
  );
}
