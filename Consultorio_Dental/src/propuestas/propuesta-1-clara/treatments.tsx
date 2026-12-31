import { SectionHeading } from "@/components/ui/section-heading";
import { TreatmentsExplorer } from "./treatments-explorer";

export function Treatments() {
  return (
    <section id="tratamientos" aria-labelledby="treatments-title" className="section-space bg-petrol-deep text-white">
      <div className="shell">
        <SectionHeading id="treatments-title" title="¿Qué te gustaría resolver?" light>
          Elige lo que te preocupa y te mostramos los tratamientos relacionados. El diagnóstico siempre lo hace un odontólogo.
        </SectionHeading>
        <TreatmentsExplorer />
      </div>
    </section>
  );
}
