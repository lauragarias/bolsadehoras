// ───────────────────────────────────────────────────────────────
//  Capa de acceso a Airtable (base "Laura G.Arias")
//  Todo se ejecuta en el servidor: el token nunca llega al navegador.
// ───────────────────────────────────────────────────────────────

const API = "https://api.airtable.com/v0";
const BASE = process.env.AIRTABLE_BASE_ID || "apps2BpbLBw6hVoGR";

// IDs reales de las tablas de tu base
export const TABLES = {
  clientes: "tblGPRFxAP4OfQcKJ",
  bolsa: "tbldb7m2hUdDoxY4n",
  credenciales: "tblI2CKLnDvMpE0zo",
  tareas: "tbliu8AxdcEcpjYkg",
  sesiones: "tblqobDxtc9Nf5cYJ",
} as const;

export type AirtableRecord = {
  id: string;
  createdTime: string;
  fields: Record<string, any>;
};

function token(): string {
  const t = process.env.AIRTABLE_TOKEN;
  if (!t) throw new Error("Falta AIRTABLE_TOKEN en las variables de entorno.");
  return t;
}

async function request(path: string, init?: RequestInit) {
  const res = await fetch(`${API}/${BASE}/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Airtable ${res.status}: ${body}`);
  }
  return res.json();
}

/** Lista registros de una tabla. Acepta filterByFormula, sort, fields, maxRecords. */
export async function listRecords(
  table: string,
  opts: {
    filterByFormula?: string;
    maxRecords?: number;
    sort?: { field: string; direction?: "asc" | "desc" }[];
    fields?: string[];
  } = {}
): Promise<AirtableRecord[]> {
  const params = new URLSearchParams();
  if (opts.filterByFormula) params.set("filterByFormula", opts.filterByFormula);
  if (opts.maxRecords) params.set("maxRecords", String(opts.maxRecords));
  opts.sort?.forEach((s, i) => {
    params.set(`sort[${i}][field]`, s.field);
    params.set(`sort[${i}][direction]`, s.direction || "asc");
  });
  opts.fields?.forEach((f) => params.append("fields[]", f));

  const records: AirtableRecord[] = [];
  let offset: string | undefined;
  do {
    if (offset) params.set("offset", offset);
    const data = await request(`${table}?${params.toString()}`);
    records.push(...(data.records || []));
    offset = data.offset;
  } while (offset);
  return records;
}

export async function getRecord(table: string, id: string): Promise<AirtableRecord> {
  return request(`${table}/${id}`);
}

/** Obtiene varios registros por sus IDs (en paralelo). */
export async function getRecords(table: string, ids: string[]): Promise<AirtableRecord[]> {
  if (!ids?.length) return [];
  return Promise.all(ids.map((id) => getRecord(table, id)));
}

export async function createRecord(
  table: string,
  fields: Record<string, any>
): Promise<AirtableRecord> {
  return request(table, {
    method: "POST",
    body: JSON.stringify({ fields, typecast: true }),
  });
}

export async function updateRecord(
  table: string,
  id: string,
  fields: Record<string, any>
): Promise<AirtableRecord> {
  return request(`${table}/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ fields, typecast: true }),
  });
}

// Escapa comillas dobles para usar valores dentro de filterByFormula
function esc(v: string) {
  return v.replace(/"/g, '\\"');
}

// ─── Helpers de dominio ────────────────────────────────────────

/** Busca un cliente por su email de acceso (insensible a mayúsculas). */
export async function findClienteByEmail(email: string): Promise<AirtableRecord | null> {
  const formula = `LOWER({emailAcceso}) = "${esc(email.toLowerCase().trim())}"`;
  const recs = await listRecords(TABLES.clientes, { filterByFormula: formula, maxRecords: 1 });
  return recs[0] || null;
}

/** Resumen de una bolsa de horas, con cálculos ya hechos (en segundos). */
export type BolsaResumen = {
  id: string;
  nombre: string;
  contratadasSeg: number;
  consumidasSeg: number; // manual + portal
  restantesSeg: number;
  porcentaje: number; // 0–100
  vencimiento: string | null;
  estado: string | null;
  fechaCompra: string | null;
};

function num(v: any): number {
  return typeof v === "number" ? v : 0;
}

export function resumirBolsa(rec: AirtableRecord): BolsaResumen {
  const f = rec.fields;
  const contratadas = num(f["hContratadas"]);
  const consumidas = num(f["hConsumidas"]) + num(f["hConsumidasPortal"]);
  const restantes = Math.max(contratadas - consumidas, 0);
  const porcentaje = contratadas > 0 ? Math.min((consumidas / contratadas) * 100, 100) : 0;
  return {
    id: rec.id,
    nombre: f["Name"] || "Bolsa de horas",
    contratadasSeg: contratadas,
    consumidasSeg: consumidas,
    restantesSeg: restantes,
    porcentaje: Math.round(porcentaje),
    vencimiento: f["vencimiento"] || null,
    estado: f["estado"] || null,
    fechaCompra: f["fechaCompra"] || null,
  };
}

/** Bolsas de horas de un cliente (a partir de los IDs enlazados en su ficha). */
export async function getBolsasDeCliente(clienteRec: AirtableRecord): Promise<BolsaResumen[]> {
  const ids: string[] = clienteRec.fields["bolsa de horas"] || [];
  const recs = await getRecords(TABLES.bolsa, ids);
  return recs.map(resumirBolsa).sort((a, b) => (b.fechaCompra || "").localeCompare(a.fechaCompra || ""));
}

/** Credenciales de un cliente. */
export async function getCredencialesDeCliente(clienteRec: AirtableRecord): Promise<AirtableRecord[]> {
  const ids: string[] = clienteRec.fields["Credenciales"] || [];
  return getRecords(TABLES.credenciales, ids);
}

/** Tareas del portal de un cliente (vía el campo enlazado inverso "Tareas portal"). */
export async function getTareasDeCliente(clienteRec: AirtableRecord): Promise<AirtableRecord[]> {
  const ids: string[] = clienteRec.fields["Tareas portal"] || [];
  const recs = await getRecords(TABLES.tareas, ids);
  return recs.sort((a, b) => (b.createdTime || "").localeCompare(a.createdTime || ""));
}

/** Convierte segundos a "Xh Ym" legible. */
export function formatDuracion(segundos: number): string {
  const totalMin = Math.round(segundos / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}
