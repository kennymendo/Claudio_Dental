/**
 * Perfiles del equipo. Los campos en `null` se muestran como pendientes.
 * Completar únicamente con información real y verificable.
 */
export interface Specialist {
  id: string;
  name: string | null;
  specialty: string;
  /** Tratamiento que se preselecciona al solicitar una cita. */
  treatmentSlug: string;
  /** p. ej. "/images/equipo/nombre.jpg" */
  photo: string | null;
  experience: string | null;
  /** Número de colegiatura o registro profesional. */
  license: string | null;
  bio: string | null;
}

const pending = { name: null, photo: null, experience: null, license: null, bio: null };

export const specialists: Specialist[] = [
  { id: "ortodoncia", specialty: "Ortodoncia", treatmentSlug: "ortodoncia", ...pending },
  { id: "implantologia", specialty: "Implantes y prótesis", treatmentSlug: "implantes-dentales", ...pending },
  { id: "estetica", specialty: "Estética y diseño de sonrisa", treatmentSlug: "diseno-de-sonrisa", ...pending },
  { id: "odontopediatria", specialty: "Odontopediatría", treatmentSlug: "odontopediatria", ...pending },
];
