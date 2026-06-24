// ───────────────────────────────────────────────────────────────
//  Autenticación: comprueba email + contraseña y devuelve la sesión.
//  - Admin (Laura): credenciales desde variables de entorno.
//  - Cliente: contra el hash guardado en Airtable (passwordHashPortal).
// ───────────────────────────────────────────────────────────────

import bcrypt from "bcryptjs";
import { findClienteByEmail } from "./airtable";
import type { Sesion } from "./session";

export async function autenticar(email: string, password: string): Promise<Sesion | null> {
  const correo = email.toLowerCase().trim();

  // 1) ¿Es la administradora (Laura)?
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const adminHash = process.env.ADMIN_PASSWORD_HASH;
  if (adminEmail && correo === adminEmail && adminHash) {
    if (bcrypt.compareSync(password, adminHash)) {
      return { role: "admin", nombre: "Laura", email: correo };
    }
    return null; // email de admin pero contraseña incorrecta
  }

  // 2) ¿Es un cliente?
  const cliente = await findClienteByEmail(correo);
  if (!cliente) return null;
  const hash: string | undefined = cliente.fields["passwordHashPortal"];
  if (!hash) return null; // cliente sin acceso configurado todavía

  if (!bcrypt.compareSync(password, hash)) return null;

  return {
    role: "client",
    nombre: cliente.fields["Cliente"] || cliente.fields["Nombre"] || "Cliente",
    email: correo,
    clienteId: cliente.id,
  };
}

/** Genera el hash de una contraseña (lo usa el script y el alta de clientes). */
export function hashearPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}
