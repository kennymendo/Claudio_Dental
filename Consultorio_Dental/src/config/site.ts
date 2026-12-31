/**
 * Datos del consultorio. Es el único archivo que hay que editar para personalizar
 * la información de contacto.
 *
 * `null` significa "dato aún no facilitado": la interfaz lo muestra como
 * pendiente o lo omite, y nunca lo sustituye por un dato inventado.
 */

type SocialNetwork = "instagram" | "facebook" | "tiktok" | "youtube";

interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  /** Teléfono en formato internacional, p. ej. "+51 999 999 999". */
  phone: string | null;
  /** WhatsApp: solo dígitos con código de país, p. ej. "51999999999". */
  whatsapp: string | null;
  email: string | null;
  address: { street: string; city: string; region: string; postalCode: string; country: string } | null;
  /** `days` se muestra al visitante; `schema` usa el formato openingHours de schema.org. */
  hours: { days: string; time: string; schema: string }[] | null;
  /** Días sin atención: 0 = domingo … 6 = sábado. */
  closedWeekdays: number[];
  social: Partial<Record<SocialNetwork, string>>;
  yearsOfExperience: number | null;
}

export const site: SiteConfig = {
  name: "CR DENT",
  tagline: "Consultorio odontológico",
  description:
    "Consultorio odontológico integral: ortodoncia, implantes, diseño de sonrisa, odontopediatría y más. Conoce los tratamientos y solicita tu cita en línea.",
  phone: "+51 955 188 762",
  whatsapp: "51955188762",
  email: null,
  address: {
    street: "Av. Chinchaysuyo 111",
    city: "Independencia",
    region: "Lima",
    postalCode: "15332",
    country: "Perú",
  },
  hours: null,
  closedWeekdays: [],
  social: {},
  yearsOfExperience: null,
};

/** Netlify define URL con la dirección del sitio; se usa si no se configura otra. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000").replace(/\/$/, "");

/** El sitio se considera publicado solo cuando se activa de forma explícita. */
export const isLive = process.env.NEXT_PUBLIC_SITE_LIVE === "true";

export const navigation = [
  { label: "Inicio", id: "inicio" },
  { label: "Nosotros", id: "nosotros" },
  { label: "Tratamientos", id: "tratamientos" },
  { label: "Especialistas", id: "especialistas" },
  { label: "Casos clínicos", id: "casos" },
  { label: "Testimonios", id: "testimonios" },
  { label: "Contacto", id: "contacto" },
] as const;

export const fullAddress = site.address
  ? [site.address.street, site.address.city, site.address.region, site.address.country].filter(Boolean).join(", ")
  : null;
