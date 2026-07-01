"use server";

import { revalidatePath } from "next/cache";
import { getSesion } from "@/lib/session";
import { updateRecord, createRecord, TABLES } from "@/lib/airtable";
import { hashearPassword } from "@/lib/auth";

export type EstadoAdmin = { ok?: boolean; error?: string };

/** Da (o reinicia) el acceso al portal de un cliente: email + contraseña. */
export async function darAccesoCliente(_prev: EstadoAdmin, formData: FormData): Promise<EstadoAdmin> {
  const sesion = await getSesion();
  if (sesion?.role !== "admin") return { error: "No autorizado." };

  const clienteId = String(formData.get("clienteId") || "");
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (!clienteId || !email || !password) return { error: "Faltan datos." };
  if (password.length < 6) return { error: "La contraseña debe tener al menos 6 caracteres." };

  try {
    await updateRecord(TABLES.clientes, clienteId, {
      emailAcceso: email,
      passwordHashPortal: hashearPassword(password),
    });
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { error: "No se pudo guardar el acceso." };
  }
}

/** Cerrar o reabrir una bolsa de horas (estado Abierta/Cerrada). */
export async function cambiarEstadoBolsa(_prev: EstadoAdmin, formData: FormData): Promise<EstadoAdmin> {
  const sesion = await getSesion();
  if (sesion?.role !== "admin") return { error: "No autorizado." };

  const bolsaId = String(formData.get("bolsaId") || "");
  const estado = String(formData.get("estado") || "");
  if (!bolsaId || (estado !== "Abierta" && estado !== "Cerrada")) {
    return { error: "Datos inválidos." };
  }

  try {
    await updateRecord(TABLES.bolsa, bolsaId, { estado });
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { error: "No se pudo cambiar el estado." };
  }
}

/** Laura crea una tarea para un cliente (también va a Todoist). */
export async function crearTareaAdmin(_prev: EstadoAdmin, formData: FormData): Promise<EstadoAdmin> {
  const sesion = await getSesion();
  if (sesion?.role !== "admin") return { error: "No autorizado." };

  const clienteId = String(formData.get("clienteId") || "");
  const titulo = String(formData.get("titulo") || "").trim();
  if (!clienteId || !titulo) return { error: "Indica cliente y título." };

  try {
    await createRecord(TABLES.tareas, {
      Tarea: titulo,
      Estado: "Nueva",
      Prioridad: "Media",
      Origen: "Laura",
      Cliente: [clienteId],
    });
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { error: "No se pudo crear la tarea." };
  }
}
