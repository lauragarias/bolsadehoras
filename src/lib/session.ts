// ───────────────────────────────────────────────────────────────
//  Sesión guardada en una cookie httpOnly (solo servidor / Node).
//  La lógica de JWT vive en jwt.ts (compatible con Edge).
// ───────────────────────────────────────────────────────────────

import { cookies } from "next/headers";
import { COOKIE_NAME, MAX_AGE, firmarSesion, verificarToken, type Sesion } from "./jwt";

export { COOKIE_NAME, verificarToken };
export type { Sesion };

/** Guarda la sesión en la cookie (desde un Server Action o Route Handler). */
export async function guardarSesion(data: Sesion) {
  const token = await firmarSesion(data);
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

/** Lee la sesión actual desde la cookie. */
export async function getSesion(): Promise<Sesion | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verificarToken(token);
}

export async function cerrarSesion() {
  cookies().delete(COOKIE_NAME);
}
