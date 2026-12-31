import Link from "next/link";
import type { ReactNode } from "react";
import { BrandIcon, type BrandName } from "@/components/ui/brand-icons";
import { Logo } from "@/components/ui/logo";
import { DemoNote, Pending } from "@/components/ui/notes";
import { fullAddress, isLive, navigation, site } from "@/config/site";
import { treatments } from "@/content/treatments";
import { telUrl } from "@/lib/utils";

const linkStyle = "inline-block py-1.5 text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline";

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 font-display text-xl font-medium">{title}</h2>
      {children}
    </div>
  );
}

export function Footer() {
  const social = Object.entries(site.social) as [BrandName, string][];

  return (
    <footer className="bg-petrol-deep pb-28 text-white sm:pb-8">
      <div className="shell pt-16 lg:pt-24">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 max-lg:[&>:first-child]:col-span-2 max-lg:[&>:last-child]:col-span-2 lg:gap-x-12 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-white/75">Odontología integral, explicada con claridad y a tu ritmo.</p>
            <div className="mt-6 flex gap-2">
              {social.length > 0 ? (
                social.map(([name, url]) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    className="grid size-11 place-items-center rounded-full border border-white/25 transition-colors hover:border-lagoon hover:bg-lagoon hover:text-petrol-deep"
                  >
                    <BrandIcon name={name} className="size-5" />
                  </a>
                ))
              ) : (
                <Pending light>Redes sociales por confirmar</Pending>
              )}
            </div>
          </div>
          <Column title="Consultorio">
            <ul>
              {navigation.map(({ id, label }) => (
                <li key={id}><Link href={`/#${id}`} className={linkStyle}>{label}</Link></li>
              ))}
            </ul>
          </Column>
          <Column title="Tratamientos">
            <ul>
              {treatments.map((t) => (
                <li key={t.slug}><Link href={`/tratamientos/${t.slug}`} className={linkStyle}>{t.name}</Link></li>
              ))}
            </ul>
          </Column>
          <Column title="Contacto">
            <ul className="grid gap-2.5 text-white/80">
              <li>{fullAddress ?? <Pending light>Dirección por confirmar</Pending>}</li>
              <li>{site.phone ? <a href={telUrl(site.phone)} className={linkStyle}>{site.phone}</a> : <Pending light>Teléfono por confirmar</Pending>}</li>
              <li>{site.email ? <a href={`mailto:${site.email}`} className={linkStyle}>{site.email}</a> : <Pending light>Correo por confirmar</Pending>}</li>
              {site.hours ? (
                site.hours.map((h) => <li key={h.days}>{h.days}: {h.time}</li>)
              ) : (
                <li><Pending light>Horarios por confirmar</Pending></li>
              )}
            </ul>
          </Column>
        </div>
        <div className="mt-16 flex flex-col gap-4 border-t border-white/15 pt-6 text-sm text-white/75 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. Todos los derechos reservados.</p>
          <Link href="/aviso-de-privacidad" className="underline underline-offset-4 hover:text-white">Aviso de privacidad</Link>
        </div>
        {!isLive && (
          <DemoNote light className="mt-5">
            Sitio en preparación. Las fotografías son referenciales: no muestran al equipo, a los pacientes ni las instalaciones del consultorio.
          </DemoNote>
        )}
      </div>
    </footer>
  );
}
