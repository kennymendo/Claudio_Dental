import { SectionHeading } from "@/components/ui/section-heading";
import { clinicalCases } from "@/content/cases";
import { CasesViewer } from "@/propuestas/compartido/cases-viewer";

export function Cases() {
  return (
    <section id="casos" aria-labelledby="cases-title" className="section-space bg-mist">
      <div className="shell">
        <SectionHeading id="cases-title" title="Mira el cambio de cerca">
          {clinicalCases.length > 0
            ? "Desliza para comparar. Son pacientes de la clínica que autorizaron mostrar su caso; cada resultado es individual."
            : "Desliza el control para comparar. Muy pronto verás aquí casos de la clínica, con autorización de cada paciente."}
        </SectionHeading>
        <CasesViewer />
      </div>
    </section>
  );
}
