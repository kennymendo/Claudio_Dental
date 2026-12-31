import { z } from "zod";
import { treatments } from "@/content/treatments";
import { GENERAL_VISIT } from "@/lib/booking-options";

const treatmentValues = [GENERAL_VISIT, ...treatments.map((t) => t.slug)];

const DAY = 86_400_000;

const fullName = z.string().trim().min(3, "Escribe tu nombre completo.").max(100, "El nombre es demasiado largo.");
const email = z.string().trim().max(150, "El correo es demasiado largo.").pipe(z.email("Escribe un correo válido, como nombre@correo.com."));
const consent = z.boolean().refine(Boolean, "Necesitamos tu autorización para contactarte.");
/** Campo trampa: invisible para las personas, tentador para los bots. */
const website = z.string().max(200).optional();

export const bookingSchema = z.object({
  treatment: z.string().refine((v) => treatmentValues.includes(v), "Elige un tratamiento o la evaluación general."),
  specialist: z.string().max(100).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Elige una fecha.")
    .refine((v) => {
      const time = Date.parse(v);
      // Un día de margen para cubrir la diferencia horaria entre visitante y servidor.
      return !Number.isNaN(time) && time > Date.now() - 2 * DAY && time < Date.now() + 366 * DAY;
    }, "Elige una fecha dentro de los próximos 12 meses."),
  slot: z.enum(["manana", "tarde", "noche", "indistinto"], "Elige un horario."),
  name: fullName,
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]+$/, "Usa solo números, espacios y el signo +.")
    .refine((v) => {
      const digits = v.replace(/\D/g, "").length;
      return digits >= 7 && digits <= 15;
    }, "Escribe un número de entre 7 y 15 dígitos."),
  email: z.union([z.literal(""), email]).optional(),
  comment: z.string().trim().max(600, "Máximo 600 caracteres.").optional(),
  consent,
  website,
});

export const testimonialSchema = z.object({
  name: fullName,
  treatment: z.string().trim().min(2, "Indica el tratamiento.").max(80),
  rating: z.coerce.number().int().min(1).max(5),
  quote: z.string().trim().min(20, "Cuéntanos un poco más (mínimo 20 caracteres).").max(600, "Máximo 600 caracteres."),
  email: z.union([z.literal(""), email]).optional(),
  consent,
  website,
});

export const contactSchema = z.object({
  name: fullName,
  email,
  message: z.string().trim().min(10, "Cuéntanos un poco más (mínimo 10 caracteres).").max(1200, "Máximo 1200 caracteres."),
  consent,
  website,
});

export type BookingInput = z.input<typeof bookingSchema>;
export type ContactInput = z.input<typeof contactSchema>;
export type TestimonialInput = z.input<typeof testimonialSchema>;
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** Primer mensaje de error de cada campo; vacío si los datos son válidos. */
function validate<T>(schema: z.ZodType, values: unknown): FieldErrors<T> {
  const parsed = schema.safeParse(values);
  const errors: FieldErrors<T> = {};
  for (const issue of parsed.error?.issues ?? []) {
    errors[issue.path[0] as keyof T] ??= issue.message;
  }
  return errors;
}

export const validateBooking = (values: unknown) => validate<BookingInput>(bookingSchema, values);
export const validateContact = (values: unknown) => validate<ContactInput>(contactSchema, values);
