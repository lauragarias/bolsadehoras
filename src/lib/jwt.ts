// ───────────────────────────────────────────────────────────────
//  Firma y verificación del token de sesión (jose).
//  Sin dependencias de Node ni de next/headers → vale en Edge (middleware).
// ───────────────────────────────────────────────────────────────

import { SignJWT, jwtVerify } from "jose";

export const COOKIE_NAME = "portal_sesion";
export const MAX_AGE = 60 * 60 * 8; // 8 horas

export type Sesion = {
  role: "admin" | "client";
  nombre: string;
  email: string;
  clienteId?: string; // solo para clientes
};

function secret(): Uint8Array {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) {
    throw new Error("Falta SESSION_SECRET (mínimo 32 caracteres) en las variables de entorno.");
  }
  return new TextEncoder().encode(s);
}

export async function firmarSesion(data: Sesion): Promise<string> {
  return new SignJWT(data as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
}

export async function verificarToken(token: string): Promise<Sesion | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as Sesion;
  } catch {
    return null;
  }
}
