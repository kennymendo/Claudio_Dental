import { CheckCircle2, Sparkles } from "lucide-react";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/session";
import { site } from "@/config/site";
import { LogoMark } from "@/components/ui/logo";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const admin = await requireAdmin();
  if (admin) redirect("/admin");

  return (
    <main className="relative grid min-h-dvh overflow-hidden lg:grid-cols-2">
      {/* Panel izquierdo - branding */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-petrol via-petrol-deep to-ink p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-lagoon/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-lagoon/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(43,179,230,0.15),transparent_50%)]" />

        <div className="relative flex items-center gap-4">
          <div className="relative">
            <div aria-hidden className="absolute inset-0 rounded-3xl bg-lagoon/40 blur-xl" />
            <div className="relative grid size-16 place-items-center rounded-3xl bg-white p-2.5 shadow-xl ring-1 ring-white/30">
              <LogoMark className="h-10 w-auto" />
            </div>
          </div>
          <div>
            <p className="font-[family-name:var(--font-ysabeau)] text-2xl leading-none tracking-tight">
              <strong className="font-bold text-white">{site.name.split(" ")[0]}</strong>{" "}
              <span className="tracking-[0.06em] text-lagoon">{site.name.split(" ").slice(1).join(" ")}</span>
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-widest text-white/60">Panel administrativo</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-lagoon ring-1 ring-white/20 backdrop-blur-sm">
            <Sparkles aria-hidden className="size-3.5" /> Sistema interno
          </p>
          <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight">
            Gestiona tu consultorio<br />
            <span className="bg-gradient-to-r from-lagoon to-white bg-clip-text text-transparent">con confianza.</span>
          </h2>
          <p className="mt-4 text-white/80">
            Todas las solicitudes, testimonios y mensajes centralizados en un solo lugar.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm">
            {[
              "Reservas en tiempo real",
              "Moderación de testimonios",
              "Mensajes de contacto organizados",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-white/90">
                <CheckCircle2 aria-hidden className="size-4 text-lagoon" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/50">
          © {new Date().getFullYear()} {site.name}. Acceso restringido.
        </p>
      </aside>

      {/* Panel derecho - formulario */}
      <section className="relative flex items-center justify-center p-6 sm:p-10">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-mist via-white to-lagoon/5 lg:hidden" />
        <div className="w-full max-w-md">
          {/* Logo visible en móvil */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="relative">
              <div aria-hidden className="absolute inset-0 rounded-2xl bg-lagoon/30 blur-md" />
              <div className="relative grid size-14 place-items-center rounded-2xl bg-white p-2 shadow-md ring-1 ring-line">
                <LogoMark className="h-9 w-auto" />
              </div>
            </div>
            <div>
              <p className="font-[family-name:var(--font-ysabeau)] text-xl leading-none">
                <strong className="font-bold text-[#025b97]">{site.name.split(" ")[0]}</strong>{" "}
                <span className="tracking-[0.06em] text-[#025b97]">{site.name.split(" ").slice(1).join(" ")}</span>
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-widest text-muted">Panel administrativo</p>
            </div>
          </div>

          <div className="animate-fade-in-up">
            <h1 className="text-3xl font-semibold tracking-tight text-ink">Bienvenido de vuelta</h1>
            <p className="mt-1.5 text-sm text-muted">Introduce tus credenciales para continuar.</p>

            <div className="mt-8 rounded-3xl border border-line/60 bg-white p-7 shadow-xl shadow-petrol/5 sm:p-8">
              <LoginForm />
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-lagoon/20 bg-lagoon/5 p-4 text-sm">
              <div className="grid size-8 shrink-0 place-items-center rounded-full bg-lagoon/20 text-lagoon-dark">
                <Sparkles aria-hidden className="size-4" />
              </div>
              <div>
                <p className="font-semibold text-ink">Modo demostración</p>
                <p className="mt-0.5 text-xs text-muted">
                  Usuario: <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-petrol ring-1 ring-line">admin@clinica.test</span>
                  {" "}· Contraseña: <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-petrol ring-1 ring-line">admin1234</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
