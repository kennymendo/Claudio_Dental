import { treatments } from "@/content/treatments";

export const timeSlots = [
  { value: "manana", label: "Mañana" },
  { value: "tarde", label: "Tarde" },
  { value: "noche", label: "Noche" },
  { value: "indistinto", label: "Cualquiera" },
] as const;

/** Opción para quien no sabe qué tratamiento necesita. */
export const GENERAL_VISIT = "evaluacion-general";

export const treatmentLabel = (value: string) =>
  treatments.find((t) => t.slug === value)?.name ?? "Evaluación general";

export const slotLabel = (value: string) => timeSlots.find((s) => s.value === value)?.label ?? value;
