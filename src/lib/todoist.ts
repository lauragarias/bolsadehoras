// ───────────────────────────────────────────────────────────────
//  Integración con Todoist (API REST v2)
//  Crea una tarea en Todoist y devuelve su id y su URL.
// ───────────────────────────────────────────────────────────────

const API = "https://api.todoist.com/rest/v2";

type NuevaTareaTodoist = {
  content: string; // título de la tarea
  description?: string;
  // Todoist usa 1 (normal) .. 4 (urgente)
  priority?: 1 | 2 | 3 | 4;
};

export async function crearTareaTodoist(
  t: NuevaTareaTodoist
): Promise<{ id: string; url: string } | null> {
  const token = process.env.TODOIST_TOKEN;
  if (!token) {
    console.warn("TODOIST_TOKEN no configurado: la tarea no se envía a Todoist.");
    return null;
  }

  const body: Record<string, any> = {
    content: t.content,
    description: t.description || "",
    priority: t.priority || 1,
  };
  if (process.env.TODOIST_PROJECT_ID) {
    body.project_id = process.env.TODOIST_PROJECT_ID;
  }

  const res = await fetch(`${API}/tasks`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!res.ok) {
    const txt = await res.text();
    console.error(`Todoist ${res.status}: ${txt}`);
    return null;
  }
  const data = await res.json();
  return { id: String(data.id), url: data.url };
}

// Mapea la prioridad de tu Airtable (Alta/Media/Baja) a la de Todoist (1–4)
export function prioridadATodoist(p?: string): 1 | 2 | 3 | 4 {
  switch (p) {
    case "Alta":
      return 4;
    case "Media":
      return 3;
    default:
      return 1;
  }
}
