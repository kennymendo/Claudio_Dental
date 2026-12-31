import Link from "next/link";
import { DemoNote } from "@/components/ui/notes";
import { isLive, site } from "@/config/site";

/** Cierre común del pie de página. */
export function LegalLine() {
  return (
    <div className="border-t border-white/20 pt-6 text-sm text-white/75">
      <div className="flex flex-col gap-3 md:flex-row md:justify-between">
        <p>© {new Date().getFullYear()} {site.name}. Todos los derechos reservados.</p>
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/aviso-de-privacidad" target="_blank" className="underline underline-offset-4 hover:text-white">Aviso de privacidad</Link>
        </p>
      </div>
      {!isLive && (
        <DemoNote light className="mt-5">
          Sitio en preparación. Las fotografías son referenciales: no muestran al equipo, a los pacientes ni las instalaciones del consultorio.
        </DemoNote>
      )}
    </div>
  );
}
