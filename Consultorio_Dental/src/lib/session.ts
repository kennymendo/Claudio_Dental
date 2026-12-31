import "server-only";
import { cookies } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";

export interface AdminSession {
  userId?: string;
  email?: string;
}

const sessionOptions: SessionOptions = {
  password: process.env.ADMIN_SESSION_SECRET || "insecure-default-demo-secret-change-me-please",
  cookieName: "clinica_admin",
  cookieOptions: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  },
};

export async function getSession() {
  const store = await cookies();
  return getIronSession<AdminSession>(store, sessionOptions);
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session.userId) return null;
  return session;
}
