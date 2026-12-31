/**
 * Testimonios. Con `demo: true` cada tarjeta se identifica como ejemplo.
 * Publicar únicamente opiniones reales y con autorización del paciente.
 */
export interface Testimonial {
  id: string;
  quote: string;
  /** Nombre autorizado por el paciente; `null` para mantener el anonimato. */
  name: string | null;
  treatment: string;
  rating: 1 | 2 | 3 | 4 | 5;
  photo: string | null;
  demo: boolean;
}

export const testimonials: Testimonial[] = [
  { id: "demo-1", quote: "Aquí un paciente podrá contar cómo fue su primera visita y si entendió su plan de tratamiento.", name: null, treatment: "Primera consulta", rating: 5, photo: null, demo: true },
  { id: "demo-2", quote: "Este espacio es para la experiencia de alguien que terminó su ortodoncia: el proceso, los controles y el resultado.", name: null, treatment: "Ortodoncia", rating: 5, photo: null, demo: true },
  { id: "demo-3", quote: "Una madre o un padre podrá explicar cómo se sintió su hijo durante la consulta.", name: null, treatment: "Odontopediatría", rating: 5, photo: null, demo: true },
  { id: "demo-4", quote: "Aquí irá la opinión de una persona que recuperó un diente y volvió a masticar con comodidad.", name: null, treatment: "Implantes dentales", rating: 5, photo: null, demo: true },
];
