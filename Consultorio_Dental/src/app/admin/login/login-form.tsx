"use client";

import { useActionState } from "react";
import { loginAction } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<{ error?: string } | undefined, FormData>(loginAction, undefined);

  return (
    <form action={action} className="mt-6 grid gap-4">
      <label className="grid gap-1 text-sm font-medium">
        Correo
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue="admin@clinica.test"
          className="h-11 rounded-xl border border-line px-3 outline-none focus:border-petrol"
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Contraseña
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-11 rounded-xl border border-line px-3 outline-none focus:border-petrol"
        />
      </label>
      {state?.error && (
        <p role="alert" className="rounded-lg border border-error/30 bg-error/5 p-2 text-sm text-error">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-11 rounded-xl bg-petrol font-semibold text-white transition-colors hover:bg-petrol/90 disabled:opacity-60"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
