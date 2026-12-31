"use client";

import { AlertCircle, ArrowRight, Eye, EyeOff, LoaderCircle, Lock, Mail } from "lucide-react";
import { useActionState, useState } from "react";
import { loginAction } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<{ error?: string } | undefined, FormData>(loginAction, undefined);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="grid gap-5">
      <div className="grid gap-1.5">
        <label htmlFor="login-email" className="text-sm font-semibold text-ink">
          Correo electrónico
        </label>
        <div className="relative">
          <Mail aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue="admin@clinica.test"
            placeholder="admin@clinica.test"
            className="h-12 w-full rounded-xl border border-line bg-white pl-10 pr-3 text-base text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-petrol focus:ring-2 focus:ring-petrol/15"
          />
        </div>
      </div>

      <div className="grid gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="login-password" className="text-sm font-semibold text-ink">
            Contraseña
          </label>
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-lagoon-dark hover:underline"
          >
            {showPassword ? <EyeOff aria-hidden className="size-3.5" /> : <Eye aria-hidden className="size-3.5" />}
            {showPassword ? "Ocultar" : "Mostrar"}
          </button>
        </div>
        <div className="relative">
          <Lock aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="••••••••"
            className="h-12 w-full rounded-xl border border-line bg-white pl-10 pr-3 text-base text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-petrol focus:ring-2 focus:ring-petrol/15"
          />
        </div>
      </div>

      {state?.error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-error/30 bg-error/5 p-3">
          <AlertCircle aria-hidden className="size-4 shrink-0 text-error" />
          <p className="text-sm text-error">{state.error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="group relative mt-2 flex h-12 items-center justify-center gap-2 overflow-hidden rounded-xl bg-petrol text-base font-semibold text-white shadow-md transition-all hover:bg-petrol-deep hover:shadow-lg disabled:opacity-70"
      >
        <span className="absolute inset-0 bg-gradient-to-r from-lagoon/0 via-lagoon/20 to-lagoon/0 opacity-0 transition-opacity group-hover:opacity-100" />
        <span className="relative flex items-center gap-2">
          {pending ? (
            <>
              <LoaderCircle aria-hidden className="size-5 animate-spin" />
              Entrando…
            </>
          ) : (
            <>
              Entrar
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </span>
      </button>
    </form>
  );
}
