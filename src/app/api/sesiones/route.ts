import { NextResponse } from "next/server";
import { getSesion } from "@/lib/session";
import { getRecord, createRecord, updateRecord, TABLES } from "@/lib/airtable";

// Guarda una sesión del cronómetro y descuenta de la bolsa (hConsumidasPortal).
export async function POST(req: Request) {
  const sesion = await getSesion();
  if (sesion?.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const { clienteId, bolsaId, tareaId, inicio, fin, segundos, notas, etiqueta } = body || {};
  if (!clienteId || !bolsaId || !segundos || segundos <= 0) {
    return NextResponse.json({ error: "Faltan datos (cliente, bolsa o duración)" }, { status: 400 });
  }

  try {
    // 1) Crear la sesión
    await createRecord(TABLES.sesiones, {
      Sesión: etiqueta || "Sesión de trabajo",
      Cliente: [clienteId],
      Bolsa: [bolsaId],
      ...(tareaId ? { Tarea: [tareaId] } : {}),
      ...(inicio ? { Inicio: inicio } : {}),
      ...(fin ? { Fin: fin } : {}),
      Duración: Math.round(segundos),
      ...(notas ? { Notas: notas } : {}),
    });

    // 2) Sumar el tiempo a hConsumidasPortal de la bolsa
    const bolsa = await getRecord(TABLES.bolsa, bolsaId);
    const previo = typeof bolsa.fields["hConsumidasPortal"] === "number" ? bolsa.fields["hConsumidasPortal"] : 0;
    await updateRecord(TABLES.bolsa, bolsaId, {
      hConsumidasPortal: previo + Math.round(segundos),
    });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: "No se pudo guardar la sesión" }, { status: 500 });
  }
}
