import { redirect } from "next/navigation";
import { getSesion } from "@/lib/session";
import { listRecords, resumirBolsa, formatDuracion, TABLES, type AirtableRecord } from "@/lib/airtable";
import { Cronometro, type ClienteTimer } from "./Cronometro";
import { AdminClienteCard, type ClienteVista } from "./AdminClienteCard";
import { Logo } from "@/components/Logo";

export const dynamic = "force-dynamic";

function fecha(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
}

// Primer ID enlazado de un campo de tipo "link"
function primerId(field: any): string | null {
  return Array.isArray(field) && field.length ? field[0] : null;
}

export default async function AdminPage() {
  const sesion = await getSesion();
  if (sesion?.role !== "admin") redirect("/login");

  const [clientes, bolsasRaw, tareasRaw] = await Promise.all([
    listRecords(TABLES.clientes, {
      fields: ["Cliente", "emailAcceso", "passwordHashPortal", "bolsa de horas"],
    }),
    listRecords(TABLES.bolsa),
    listRecords(TABLES.tareas, { fields: ["Tarea", "Cliente", "Estado"] }),
  ]);

  // Agrupar bolsas y tareas por cliente
  const bolsasPorCliente = new Map<string, AirtableRecord[]>();
  for (const b of bolsasRaw) {
    const cid = primerId(b.fields["cliente"]);
    if (!cid) continue;
    (bolsasPorCliente.get(cid) || bolsasPorCliente.set(cid, []).get(cid)!).push(b);
  }
  const tareasPorCliente = new Map<string, AirtableRecord[]>();
  for (const t of tareasRaw) {
    const cid = primerId(t.fields["Cliente"]);
    if (!cid) continue;
    (tareasPorCliente.get(cid) || tareasPorCliente.set(cid, []).get(cid)!).push(t);
  }

  // Solo clientes con bolsa de horas (los relevantes para este portal)
  const conBolsa = clientes.filter((c) => (bolsasPorCliente.get(c.id)?.length || 0) > 0);

  const clientesTimer: ClienteTimer[] = conBolsa.map((c) => ({
    id: c.id,
    nombre: c.fields["Cliente"] || "Cliente",
    bolsas: (bolsasPorCliente.get(c.id) || [])
      .map(resumirBolsa)
      .filter((r) => r.estado !== "Cerrada")
      .map((r) => ({ id: r.id, nombre: `${r.nombre} · ${formatDuracion(r.restantesSeg)} libres`, restantesSeg: r.restantesSeg })),
    tareas: (tareasPorCliente.get(c.id) || [])
      .filter((t) => t.fields["Estado"] !== "Hecha" && t.fields["Estado"] !== "Cancelada")
      .map((t) => ({ id: t.id, titulo: t.fields["Tarea"] || "Tarea" })),
  }));

  const clientesVista: ClienteVista[] = conBolsa.map((c) => ({
    id: c.id,
    nombre: c.fields["Cliente"] || "Cliente",
    emailAcceso: c.fields["emailAcceso"] || "",
    tieneAcceso: Boolean(c.fields["passwordHashPortal"]),
    bolsas: (bolsasPorCliente.get(c.id) || []).map((b) => {
      const r = resumirBolsa(b);
      return {
        id: r.id,
        estado: r.estado || "Abierta",
        nombre: r.nombre,
        porcentaje: r.porcentaje,
        restantes: formatDuracion(r.restantesSeg),
        consumido: formatDuracion(r.consumidasSeg),
        contratadas: formatDuracion(r.contratadasSeg),
        vence: fecha(r.vencimiento),
      };
    }),
  }));

  return (
    <div className="min-h-screen">
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
          <div>
            <Logo variant="blanco" className="h-8 w-auto" />
            <p className="mt-1 text-sm text-white/70">Panel de administración</p>
          </div>
          <a href="/logout" className="btn-outline border-white text-white hover:bg-white hover:text-navy">Salir</a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        <Cronometro clientes={clientesTimer} />

        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="display text-3xl text-navy">Tus clientes</h2>
            <span className="text-sm text-grayText">{clientesVista.length} con bolsa de horas</span>
          </div>
          {clientesVista.length === 0 ? (
            <div className="card">
              <p className="text-grayText">
                Todavía no hay clientes con bolsa de horas. Crea una bolsa en Airtable y aparecerá aquí. ✱
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {clientesVista.map((c) => (
                <AdminClienteCard key={c.id} cliente={c} />
              ))}
            </div>
          )}
        </section>

        <footer className="pt-4 text-center text-sm text-grayMuted">
          ✱ Laura G.Arias · Panel interno
        </footer>
      </main>
    </div>
  );
}
