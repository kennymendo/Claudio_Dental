import "server-only";
import { site } from "@/config/site";

export type SubmitResult = { status: "sent" | "not_configured" | "rate_limited" | "invalid" | "error" };

export interface Lead {
  type: "cita" | "contacto";
  subject: string;
  replyTo: string;
  fields: Record<string, string>;
}

const TIMEOUT_MS = 8_000;

async function post(url: string, body: unknown, headers: Record<string, string> = {}) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Respuesta ${response.status}: ${text.slice(0, 300)}`);
  }
}

/** Envía un correo de confirmación al paciente usando Resend, si está configurado. */
export async function sendPatientConfirmation(params: {
  to: string;
  patientName: string;
  summary: string;
  fields: Record<string, string>;
}): Promise<"sent" | "not_configured" | "error"> {
  const { RESEND_API_KEY, LEADS_EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !LEADS_EMAIL_FROM) return "not_configured";

  const detalle = Object.entries(params.fields)
    .map(([label, value]) => `  ${label}: ${value}`)
    .join("\n");

  const text = [
    `Hola ${params.patientName},`,
    "",
    `Recibimos tu solicitud de cita en ${site.name}.`,
    "Aún no es una cita confirmada: el consultorio se pondrá en contacto contigo para acordar la hora exacta.",
    "",
    "Resumen:",
    `  ${params.summary}`,
    "",
    "Detalles de tu solicitud:",
    detalle,
    "",
    "Si necesitas cambiar algo, responde a este correo o escríbenos por WhatsApp.",
    "",
    `— ${site.name}`,
  ].join("\n");

  try {
    await post(
      "https://api.resend.com/emails",
      {
        from: LEADS_EMAIL_FROM,
        to: [params.to],
        subject: `Recibimos tu solicitud · ${site.name}`,
        text,
      },
      { Authorization: `Bearer ${RESEND_API_KEY}` },
    );
    return "sent";
  } catch (error) {
    console.error("[leads] Falló correo al paciente:", String(error));
    return "error";
  }
}

/**
 * Entrega la solicitud por las vías configuradas (webhook o correo).
 * Si no hay ninguna, lo comunica: nunca se finge un envío.
 */
export async function deliverLead(lead: Lead): Promise<SubmitResult> {
  const { LEADS_WEBHOOK_URL, RESEND_API_KEY, LEADS_EMAIL_FROM, LEADS_EMAIL_TO } = process.env;
  const deliveries: Promise<void>[] = [];

  if (LEADS_WEBHOOK_URL) {
    deliveries.push(post(LEADS_WEBHOOK_URL, { type: lead.type, receivedAt: new Date().toISOString(), ...lead.fields }));
  }
  if (RESEND_API_KEY && LEADS_EMAIL_FROM && LEADS_EMAIL_TO) {
    deliveries.push(
      post(
        "https://api.resend.com/emails",
        {
          from: LEADS_EMAIL_FROM,
          to: LEADS_EMAIL_TO.split(",").map((address) => address.trim()),
          reply_to: lead.replyTo,
          subject: `${lead.subject} · ${site.name}`,
          text: Object.entries(lead.fields).map(([label, value]) => `${label}: ${value}`).join("\n"),
        },
        { Authorization: `Bearer ${RESEND_API_KEY}` },
      ),
    );
  }
  if (deliveries.length === 0) return { status: "not_configured" };

  const results = await Promise.allSettled(deliveries);
  for (const result of results) {
    // Se registra la causa, nunca los datos del paciente.
    if (result.status === "rejected") console.error("[leads] Falló una entrega:", String(result.reason));
  }
  return { status: results.some((r) => r.status === "fulfilled") ? "sent" : "error" };
}

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const attempts = new Map<string, number[]>();

/**
 * Límite básico por instancia. Con varias instancias o tráfico alto conviene
 * sustituirlo por un almacén compartido o el firewall del alojamiento.
 */
export function isRateLimited(key: string): boolean {
  const now = Date.now();
  if (attempts.size > 5_000) {
    for (const [k, times] of attempts) if (now - (times.at(-1) ?? 0) > WINDOW_MS) attempts.delete(k);
  }
  const recent = (attempts.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  attempts.set(key, [...recent, now]);
  return false;
}
