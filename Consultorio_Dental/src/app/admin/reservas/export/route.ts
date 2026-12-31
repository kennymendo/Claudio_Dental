import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { slotLabel, treatmentLabel } from "@/lib/booking-options";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Completada",
};

/** Escapa un valor para CSV: envuelve en comillas y duplica las comillas internas. */
function escape(value: string | null | undefined): string {
  const str = value == null ? "" : String(value);
  if (/[",\n;]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();

  const bookings = await prisma.booking.findMany({
    where: {
      ...(status && { status }),
      ...(q && {
        OR: [
          { name: { contains: q } },
          { email: { contains: q } },
          { phone: { contains: q } },
        ],
      }),
    },
    orderBy: { createdAt: "desc" },
  });

  const header = [
    "Fecha",
    "Hora",
    "Franja",
    "Paciente",
    "Celular",
    "Correo",
    "Tratamiento",
    "Especialista",
    "Estado",
    "Comentario paciente",
    "Nota interna",
    "Creada",
  ];

  const rows = bookings.map((b) => {
    // Fecha visible: DD-MM-YYYY
    const [y, m, d] = b.date.split("-");
    const fechaVisible = `${d}-${m}-${y}`;
    const createdAt = new Intl.DateTimeFormat("es-PE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Lima",
    }).format(b.createdAt);

    return [
      fechaVisible,
      b.scheduledTime ?? "",
      slotLabel(b.slot),
      b.name,
      b.phone,
      b.email,
      treatmentLabel(b.treatment),
      b.specialist ?? "",
      STATUS_LABEL[b.status] ?? b.status,
      b.comment ?? "",
      b.adminNote ?? "",
      createdAt,
    ].map(escape).join(";");
  });

  // BOM para que Excel reconozca UTF-8.
  const bom = "﻿";
  const csv = bom + header.map(escape).join(";") + "\n" + rows.join("\n");

  const timestamp = new Date().toISOString().slice(0, 10);
  const filename = `reservas-${timestamp}.csv`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
