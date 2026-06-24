"use server";

import { redirect } from "next/navigation";
import { autenticar } from "@/lib/auth";
import { guardarSesion } from "@/lib/session";

export type EstadoLogin = { error?: string };

export async function login(_prev: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { error: "Escribe tu email y tu contraseña." };
  }

  let sesion;
  try {
    sesion = await autenticar(email, password);
  } catch (e) {
    console.error(e);
    return { error: "No hemos podido conectar. Inténtalo de nuevo en un momento." };
  }

  if (!sesion) {
    return { error: "Email o contraseña incorrectos." };
  }

  await guardarSesion(sesion);
  redirect(sesion.role === "admin" ? "/admin" : "/dashboard");
}
