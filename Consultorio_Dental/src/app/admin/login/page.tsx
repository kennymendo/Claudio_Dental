import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/session";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const admin = await requireAdmin();
  if (admin) redirect("/admin");

  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <h1 className="text-2xl font-semibold">Acceso de la clínica</h1>
        <p className="mt-1 text-sm text-muted">Introduce tus credenciales para ver las reservas.</p>
        <LoginForm />
        <p className="mt-6 rounded-2xl bg-mist p-3 text-xs text-muted">
          Demo local — usuario: <strong>admin@clinica.test</strong> · contraseña: <strong>admin1234</strong>
        </p>
      </div>
    </main>
  );
}
