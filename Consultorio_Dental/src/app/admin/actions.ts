"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { getSession, requireAdmin } from "@/lib/session";

export async function loginAction(_prev: { error?: string } | undefined, formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Introduce usuario y contraseña." };

  const user = await prisma.adminUser.findUnique({ where: { email } });
  if (!user) return { error: "Credenciales inválidas." };
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return { error: "Credenciales inválidas." };

  const session = await getSession();
  session.userId = user.id;
  session.email = user.email;
  await session.save();
  redirect("/admin");
}

export async function logoutAction() {
  const session = await getSession();
  session.destroy();
  redirect("/admin/login");
}

const ALLOWED_STATUSES = ["pending", "confirmed", "cancelled", "completed"] as const;
type AllowedStatus = (typeof ALLOWED_STATUSES)[number];

export async function updateBookingStatus(id: string, status: string) {
  const admin = await requireAdmin();
  if (!admin) throw new Error("No autorizado");
  if (!ALLOWED_STATUSES.includes(status as AllowedStatus)) throw new Error("Estado inválido");

  await prisma.booking.update({ where: { id }, data: { status } });
  revalidatePath("/admin");
}

export async function updateBookingNote(id: string, note: string) {
  const admin = await requireAdmin();
  if (!admin) throw new Error("No autorizado");
  await prisma.booking.update({ where: { id }, data: { adminNote: note.slice(0, 500) || null } });
  revalidatePath("/admin");
}

export async function deleteBooking(id: string) {
  const admin = await requireAdmin();
  if (!admin) throw new Error("No autorizado");
  await prisma.booking.delete({ where: { id } });
  revalidatePath("/admin");
}

export async function updateBookingSchedule(
  id: string,
  date: string,
  slot: string,
  scheduledTime: string,
  note: string,
) {
  const admin = await requireAdmin();
  if (!admin) throw new Error("No autorizado");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Fecha inválida");
  if (!["manana", "tarde", "noche", "indistinto"].includes(slot)) throw new Error("Horario inválido");
  const time = scheduledTime.trim();
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error("Hora inválida");
  await prisma.booking.update({
    where: { id },
    data: {
      date,
      slot,
      scheduledTime: time || null,
      adminNote: note.slice(0, 500) || null,
    },
  });
  revalidatePath("/admin");
  revalidatePath("/admin/calendario");
}

export async function updateBookingTime(id: string, time: string) {
  const admin = await requireAdmin();
  if (!admin) throw new Error("No autorizado");
  const trimmed = time.trim();
  // Acepta vacío (para borrar) o HH:MM válido
  if (trimmed && !/^([01]\d|2[0-3]):[0-5]\d$/.test(trimmed)) throw new Error("Hora inválida");
  await prisma.booking.update({ where: { id }, data: { scheduledTime: trimmed || null } });
  revalidatePath("/admin");
  revalidatePath("/admin/calendario");
}

export interface CreateBookingAdminInput {
  name: string;
  phone: string;
  email?: string;
  treatment: string;
  specialist?: string;
  date: string;
  slot: string;
  scheduledTime?: string;
  comment?: string;
  status?: string;
}

export async function createBookingAdmin(input: CreateBookingAdminInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "No autorizado" };

  const name = input.name.trim();
  const phone = input.phone.trim();
  const email = (input.email ?? "").trim();
  const treatment = input.treatment.trim();
  const date = input.date;
  const slot = input.slot;
  const scheduledTime = (input.scheduledTime ?? "").trim();
  const comment = (input.comment ?? "").trim();
  const specialist = (input.specialist ?? "").trim();
  const status = input.status ?? "confirmed";

  if (name.length < 3) return { ok: false, error: "Nombre muy corto." };
  if (!/^\+?[\d\s()-]{7,20}$/.test(phone)) return { ok: false, error: "Celular inválido." };
  if (!treatment) return { ok: false, error: "Elige un tratamiento." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: "Fecha inválida." };
  if (!["manana", "tarde", "noche", "indistinto"].includes(slot)) return { ok: false, error: "Horario inválido." };
  if (scheduledTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(scheduledTime)) return { ok: false, error: "Hora inválida." };
  if (!["pending", "confirmed", "completed", "cancelled"].includes(status)) return { ok: false, error: "Estado inválido." };

  try {
    await prisma.booking.create({
      data: {
        name,
        phone,
        email,
        treatment,
        specialist: specialist || null,
        date,
        slot,
        scheduledTime: scheduledTime || null,
        comment: comment || null,
        status,
      },
    });
    revalidatePath("/admin");
    revalidatePath("/admin/calendario");
    return { ok: true };
  } catch (error) {
    console.error("[admin] fallo al crear reserva:", error);
    return { ok: false, error: "No pudimos guardar la reserva." };
  }
}

const TESTIMONIAL_STATUSES = ["pending", "approved", "rejected"] as const;
type TestimonialStatus = (typeof TESTIMONIAL_STATUSES)[number];

export async function updateTestimonialStatus(id: string, status: string) {
  const admin = await requireAdmin();
  if (!admin) throw new Error("No autorizado");
  if (!TESTIMONIAL_STATUSES.includes(status as TestimonialStatus)) throw new Error("Estado inválido");
  await prisma.testimonial.update({ where: { id }, data: { status } });
  revalidatePath("/admin/testimonios");
  revalidatePath("/");
}

export async function deleteTestimonial(id: string) {
  const admin = await requireAdmin();
  if (!admin) throw new Error("No autorizado");
  await prisma.testimonial.delete({ where: { id } });
  revalidatePath("/admin/testimonios");
  revalidatePath("/");
}

const MESSAGE_STATUSES = ["new", "read", "replied", "archived"] as const;
type MessageStatus = (typeof MESSAGE_STATUSES)[number];

export async function updateMessageStatus(id: string, status: string) {
  const admin = await requireAdmin();
  if (!admin) throw new Error("No autorizado");
  if (!MESSAGE_STATUSES.includes(status as MessageStatus)) throw new Error("Estado inválido");
  await prisma.contactMessage.update({ where: { id }, data: { status } });
  revalidatePath("/admin/mensajes");
}

export async function deleteMessage(id: string) {
  const admin = await requireAdmin();
  if (!admin) throw new Error("No autorizado");
  await prisma.contactMessage.delete({ where: { id } });
  revalidatePath("/admin/mensajes");
}
