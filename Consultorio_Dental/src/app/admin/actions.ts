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
