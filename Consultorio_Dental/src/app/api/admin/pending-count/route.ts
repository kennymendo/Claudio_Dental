import { NextResponse } from "next/server";
import { getAdminBadges } from "@/app/admin/badges";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const badges = await getAdminBadges();
  return NextResponse.json(badges);
}
