/**
 * Casos clínicos reales. Requisitos para añadir uno:
 *  - Fotografías de la propia consultorio, con el mismo encuadre antes y después.
 *  - Autorización escrita del paciente (`consent: true`; sin ella no compila).
 *
 * Mientras la lista esté vacía, la sección muestra ilustraciones
 * identificadas como demostración, nunca como resultados clínicos.
 */
export interface ClinicalCase {
  id: string;
  title: string;
  treatment: string;
  description: string;
  before: string;
  after: string;
  consent: true;
}

export const clinicalCases: ClinicalCase[] = [];

export type DemoKind = "alineacion" | "color" | "pieza";

export const demoCases: { id: DemoKind; title: string; description: string }[] = [
  { id: "alineacion", title: "Alineación", description: "Cómo cambia la posición de los dientes con un tratamiento de ortodoncia." },
  { id: "color", title: "Color", description: "Cómo se aprecia un cambio de tono después de un blanqueamiento." },
  { id: "pieza", title: "Pieza ausente", description: "Cómo se recupera el espacio al reponer un diente." },
];
