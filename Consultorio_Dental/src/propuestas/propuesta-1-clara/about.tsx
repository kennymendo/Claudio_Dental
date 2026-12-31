import { DemoNote, Pending } from "@/components/ui/notes";
import { SectionHeading } from "@/components/ui/section-heading";
import { isLive, site } from "@/config/site";
import { differentiators, technology } from "@/content/clinic";
import { FacilitiesGallery } from "./facilities-gallery";

export function About() {
  return (
    <section id="nosotros" aria-labelledby="about-title" className="section-space">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div className="flex flex-col justify-between gap-10">
            <SectionHeading id="about-title" title="Un consultorio donde entiendes lo que pasa en tu boca">
              Reunimos distintas especialidades para que tu tratamiento siga un solo plan, con un equipo que se coordina por ti.
            </SectionHeading>
            <dl className="reveal grid gap-6">
              <div>
                <dt className="title-md">Nuestra misión</dt>
                <dd className="mt-1.5 text-muted">Cuidar la salud bucal de cada persona con criterio clínico, honestidad y respeto por su tiempo.</dd>
              </div>
              <div>
                <dt className="title-md">Experiencia profesional</dt>
                <dd className="mt-1.5 text-muted">
                  {site.yearsOfExperience ? `${site.yearsOfExperience} años atendiendo pacientes.` : <Pending>Trayectoria del consultorio por confirmar</Pending>}
                </dd>
              </div>
            </dl>
          </div>
          <div className="reveal">
            <FacilitiesGallery />
            {!isLive && <DemoNote className="mt-4">Imágenes referenciales, hasta contar con fotografías del consultorio.</DemoNote>}
          </div>
        </div>

        <ul className="mt-16 grid gap-x-12 gap-y-8 md:grid-cols-3 lg:mt-24">
          {differentiators.map(({ title, text }) => (
            <li key={title} className="reveal border-t-2 border-petrol pt-5">
              <h3 className="title-md">{title}</h3>
              <p className="mt-2 text-muted">{text}</p>
            </li>
          ))}
        </ul>

        <div className="reveal mt-16 rounded-3xl bg-mist p-6 sm:p-10 lg:mt-20 lg:p-14">
          <h3 className="title-md">Tecnología que ayuda a decidir mejor</h3>
          <ul className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {technology.map(({ title, text }) => (
              <li key={title}>
                <strong className="font-semibold text-lagoon-dark">{title}</strong>
                <p className="mt-1 text-[0.98rem] text-muted">{text}</p>
              </li>
            ))}
          </ul>
          {!isLive && <DemoNote className="mt-8">Equipamiento propuesto, por confirmar con el consultorio.</DemoNote>}
        </div>
      </div>
    </section>
  );
}
