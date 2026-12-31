import { Clock, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { BrandIcon } from "@/components/ui/brand-icons";
import { Pending } from "@/components/ui/notes";
import { SectionHeading } from "@/components/ui/section-heading";
import { fullAddress, site } from "@/config/site";
import { telUrl, whatsappUrl } from "@/lib/utils";
import { ContactForm } from "@/propuestas/compartido/contact-form";
import { LocationMap } from "@/propuestas/compartido/location-map";

const link = "underline decoration-lagoon-dark/40 underline-offset-4 transition-colors hover:text-lagoon-dark";

function Item({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="relative pl-10">
      <dt className="font-semibold">
        <span aria-hidden className="absolute left-0 top-0.5 text-lagoon-dark">{icon}</span>
        {title}
      </dt>
      <dd className="text-muted">{children}</dd>
    </div>
  );
}

const icon = (Icon: LucideIcon) => <Icon strokeWidth={1.6} className="size-6" />;

export function Contact() {
  const whatsapp = whatsappUrl("Hola, tengo una consulta.");
  return (
    <section id="contacto" aria-labelledby="contact-title" className="section-space">
      <div className="shell">
        <SectionHeading id="contact-title" title="Estamos para ayudarte">
          ¿Tienes una duda antes de reservar? Escríbenos o acércate al consultorio.
        </SectionHeading>
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-10">
            <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
              <Item icon={icon(MapPin)} title="Dirección">{fullAddress ?? <Pending />}</Item>
              <Item icon={icon(Phone)} title="Teléfono">{site.phone ? <a href={telUrl(site.phone)} className={link}>{site.phone}</a> : <Pending />}</Item>
              <Item icon={<BrandIcon name="whatsapp" className="size-6" />} title="WhatsApp">
                {whatsapp ? <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={link}>Iniciar conversación</a> : <Pending />}
              </Item>
              <Item icon={icon(Mail)} title="Correo electrónico">{site.email ? <a href={`mailto:${site.email}`} className={link}>{site.email}</a> : <Pending />}</Item>
              <Item icon={icon(Clock)} title="Horarios de atención">
                {site.hours ? site.hours.map((h) => <span key={h.days} className="block">{h.days}: {h.time}</span>) : <Pending />}
              </Item>
            </dl>
            <LocationMap />
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
