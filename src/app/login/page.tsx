"use client";

import { useFormState, useFormStatus } from "react-dom";
import { login, type EstadoLogin } from "./actions";
import { Logo } from "@/components/Logo";

function BotonEntrar() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary w-full" disabled={pending}>
      {pending ? "Entrando…" : "Entrar"}
    </button>
  );
}

export default function LoginPage() {
  const [estado, formAction] = useFormState<EstadoLogin, FormData>(login, {});

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center text-white">
          <Logo variant="blanco" className="h-12 w-auto" />
          <h1 className="mt-5 text-2xl font-extrabold text-white">Portal de clientes</h1>
          <p className="mt-1 text-base text-white/70">SEO Local &amp; Webs con propósito</p>
        </div>

        <form action={formAction} className="card space-y-5">
          <p className="font-text text-grayText">
            Entra y verás tu <strong className="text-navy">bolsa de horas</strong>, tus tareas y tus
            accesos. Todo en orden, sin líos.
          </p>

          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="tu@email.com" />
          </div>

          <div>
            <label className="label" htmlFor="password">
              Contraseña
            </label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="input" placeholder="••••••••" />
          </div>

          {estado.error && (
            <p className="rounded-2xl bg-pink/10 px-4 py-2 text-sm font-semibold text-pink">{estado.error}</p>
          )}

          <BotonEntrar />
        </form>

        <p className="mt-6 text-center text-sm text-white/60">
          ¿Problemas para entrar? Escríbeme y lo vemos juntas.
        </p>
      </div>
    </main>
  );
}
