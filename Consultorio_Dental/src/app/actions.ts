"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { deliverLead, isRateLimited, type SubmitResult } from "@/lib/leads";
import { slotLabel, treatmentLabel } from "@/lib/booking-options";
import { bookingSchema, contactSchema, testimonialSchema, type BookingInput, type ContactInput, type TestimonialInput } from "@/lib/validation";

async function limited(form: string) {
  const list = await headers();
  const ip = list.get("x-forwarded-for")?.split(",")[0].trim() ?? list.get("x-real-ip") ?? "local";
  return isRateLimited(`${form}:${ip}`);
}

export async function submitBooking(input: BookingInput): Promise<SubmitResult> {
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success || parsed.data.website) return { status: "invalid" };
  if (await limited("cita")) return { status: "rate_limited" };

  const data = parsed.data;

  try {
    await prisma.booking.create({
      data: {
        treatment: data.treatment,
        specialist: data.specialist || null,
        date: data.date,
        slot: data.slot,
        name: data.name,
        phone: data.phone,
        email: data.email || "",
        comment: data.comment || null,
        status: "pending",
      },
    });
  } catch (error: unknown) {
    console.error("[booking] fallo al guardar:", error);
    return { status: "error" };
  }

  const fields = {
    Nombre: data.name,
    Celular: data.phone,
    Correo: data.email || "—",
    Tratamiento: treatmentLabel(data.treatment),
    ...(data.specialist && { Especialista: data.specialist }),
    "Fecha deseada": data.date,
    Horario: slotLabel(data.slot),
    Comentario: data.comment || "—",
  };

  // Notificación al consultorio (webhook + correo).
  const delivery = await deliverLead({
    type: "cita",
    subject: "Nueva solicitud de cita",
    replyTo: data.email || "",
    fields,
  });

  // En la demo local, aunque no haya email configurado, confirmamos al paciente.
  if (delivery.status === "not_configured") return { status: "sent" };
  return delivery;
}

export async function submitTestimonial(input: TestimonialInput): Promise<SubmitResult> {
  const parsed = testimonialSchema.safeParse(input);
  if (!parsed.success || parsed.data.website) return { status: "invalid" };
  if (await limited("testimonio")) return { status: "rate_limited" };

  const data = parsed.data;
  try {
    await prisma.testimonial.create({
      data: {
        name: data.name,
        treatment: data.treatment,
        rating: data.rating,
        quote: data.quote,
        email: data.email || null,
        status: "pending",
      },
    });
    return { status: "sent" };
  } catch (error) {
    console.error("[testimonio] fallo al guardar:", error);
    return { status: "error" };
  }
}

export async function submitContact(input: ContactInput): Promise<SubmitResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success || parsed.data.website) return { status: "invalid" };
  if (await limited("contacto")) return { status: "rate_limited" };

  const { name, email, message } = parsed.data;

  // Siempre guardar en BD, aunque no haya email configurado.
  try {
    await prisma.contactMessage.create({ data: { name, email, message, status: "new" } });
  } catch (error) {
    console.error("[contacto] fallo al guardar:", error);
    return { status: "error" };
  }

  const delivery = await deliverLead({
    type: "contacto",
    subject: "Nuevo mensaje de contacto",
    replyTo: email,
    fields: { Nombre: name, Correo: email, Mensaje: message },
  });

  if (delivery.status === "not_configured") return { status: "sent" };
  return delivery;
}
