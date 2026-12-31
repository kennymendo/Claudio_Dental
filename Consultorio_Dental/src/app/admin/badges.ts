import "server-only";
import { prisma } from "@/lib/db";

/** Contadores de elementos pendientes/nuevos para las pestañas del admin. */
export async function getAdminBadges() {
  const [reservas, testimonios, mensajes] = await Promise.all([
    prisma.booking.count({ where: { status: "pending" } }),
    prisma.testimonial.count({ where: { status: "pending" } }),
    prisma.contactMessage.count({ where: { status: "new" } }),
  ]);
  return { reservas, testimonios, mensajes };
}
