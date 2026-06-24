"use server";

import { revalidatePath } from "next/cache";
import { createRecord, updateRecord, TABLES } from "@/lib/airtable";
import { crearTareaTodoist, prioridadATodoist } from "@/lib/todoist";
import { getSesion } from "@/lib/session";

export type EstadoForm = { ok?: boolean; error?: string };

/** El cliente crea una tarea desde el portal → Airtable + Todoist. */
export async function crearTareaCliente(_prev: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const sesion = await getSesion();
  if (!sesion?.clienteId) return { error: "Tu sesión ha caducado, vuelve a entrar." };

  const titulo = String(formData.get("titulo") || "").trim();
  const descripcion = String(formData.get("descripcion") || "").trim();
  const prioridad = String(formData.get("prioridad") || "Media");

  if (!titulo) return { error: "Ponle un título a la tarea." };

  try {
    // 1) Crear en Airtable (tabla "Tareas portal")
    const rec = await createRecord(TABLES.tareas, {
      Tarea: titulo,
      Descripción: descripcion,
      Estado: "Nueva",
      Prioridad: prioridad,
      Origen: "Cliente",
      Cliente: [sesion.clienteId],
    });

    // 2) Crear en Todoist y guardar el enlace de vuelta en Airtable
    const todo = await crearTareaTodoist({
      content: `[${sesion.nombre}] ${titulo}`,
      description: descripcion,
      priority: prioridadATodoist(prioridad),
    });
    if (todo) {
      await updateRecord(TABLES.tareas, rec.id, { idTodoist: todo.id, urlTodoist: todo.url });
    }

    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { error: "No hemos podido guardar la tarea. Inténtalo de nuevo." };
  }
}

/** El cliente guarda una credencial → tabla "Credenciales". */
export async function crearCredencial(_prev: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const sesion = await getSesion();
  if (!sesion?.clienteId) return { error: "Tu sesión ha caducado, vuelve a entrar." };

  const servicio = String(formData.get("servicio") || "").trim();
  const usuario = String(formData.get("usuario") || "").trim();
  const contrasena = String(formData.get("contrasena") || "").trim();
  const url = String(formData.get("url") || "").trim();

  if (!servicio) return { error: "Indica de qué servicio o plataforma es." };

  try {
    await createRecord(TABLES.credenciales, {
      "Servicio/Plataforma": servicio,
      Usuario: usuario,
      Contraseña: contrasena,
      "URL de acceso": url || undefined,
      "👩🏻‍💻 Clientes": [sesion.clienteId],
    });
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { error: "No hemos podido guardar el acceso. Inténtalo de nuevo." };
  }
}
