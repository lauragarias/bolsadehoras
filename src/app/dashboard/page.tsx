import { redirect } from "next/navigation";
import { getSesion } from "@/lib/session";
import {
  getRecord,
  getBolsasDeCliente,
  getCredencialesDeCliente,
  getTareasDeCliente,
  TABLES,
} from "@/lib/airtable";
import { BolsaHoras } from "@/components/BolsaHoras";
import { Logo } from "@/components/Logo";
import { FormTarea, FormCredencial } from "./Formularios";

export const dynamic = "force-dynamic";

const ESTADO_COLOR: Record<string, string> = {
  Nueva: "bg-indigo/10 text-indigo",
  "En curso": "bg-yellow/30 text-navy",
  Hecha: "bg-green-100 text-green-700",
  Cancelada: "bg-base text-grayText",
};

export default async function DashboardCliente() {
  const sesion = await getSesion();
  if (!sesion) redirect("/login");
  if (sesion.role === "admin") redirect("/admin");

  const cliente = await getRecord(TABLES.clientes, sesion.clienteId!);
  const [bolsas, credenciales, tareas] = await Promise.all([
    getBolsasDeCliente(cliente),
    getCredencialesDeCliente(cliente),
    getTareasDeCliente(cliente),
  ]);

  const nombre = cliente.fields["Cliente"] || sesion.nombre;

  return (
    <div className="min-h-screen">
      {/* Cabecera */}
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
          <div>
            <Logo variant="blanco" className="h-8 w-auto" />
            <p className="mt-1 text-sm text-white/70">Tu portal</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-white/80 sm:inline">Hola, {nombre}</span>
            <a href="/logout" className="btn-outline border-white text-white hover:bg-white hover:text-navy">
              Salir
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <section>
          <h1 className="text-2xl font-extrabold text-navy">
            Hola {nombre} 👋
          </h1>
          <p className="text-grayText">Aquí tienes tu bolsa de horas, tus tareas y tus accesos. Todo en orden.</p>
        </section>

        {/* Bolsa(s) de horas */}
        <section className="grid gap-6 md:grid-cols-2">
          {bolsas.length === 0 ? (
            <div className="card md:col-span-2">
              <p className="text-grayText">Todavía no tienes una bolsa de horas activa. En cuanto la activemos, la verás aquí. ✱</p>
            </div>
          ) : (
            bolsas.map((b) => <BolsaHoras key={b.id} bolsa={b} />)
          )}
        </section>

        {/* Tareas */}
        <section>
          <h2 className="display mb-3 text-3xl text-navy">Tus tareas</h2>
          <div className="card">
            {tareas.length === 0 ? (
              <p className="text-grayText">Aún no hay tareas. Pídeme la primera abajo. 👇</p>
            ) : (
              <ul className="divide-y divide-base">
                {tareas.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-4 py-3">
                    <div>
                      <p className="font-semibold text-navy">{t.fields["Tarea"]}</p>
                      {t.fields["Descripción"] && (
                        <p className="text-sm text-grayText">{t.fields["Descripción"]}</p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 rounded-pill px-3 py-1 text-xs font-semibold ${
                        ESTADO_COLOR[t.fields["Estado"]] || "bg-base text-grayText"
                      }`}
                    >
                      {t.fields["Estado"] || "Nueva"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Accesos / credenciales */}
        <section>
          <h2 className="display mb-3 text-3xl text-navy">Tus accesos</h2>
          <div className="card">
            {credenciales.length === 0 ? (
              <p className="text-grayText">Todavía no me has dado ningún acceso. Puedes añadirlos abajo. 🔐</p>
            ) : (
              <ul className="divide-y divide-base">
                {credenciales.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <p className="font-semibold text-navy">{c.fields["Servicio/Plataforma"]}</p>
                      <p className="text-sm text-grayText">
                        {c.fields["Usuario"] || "—"} · contraseña ••••••
                      </p>
                    </div>
                    {c.fields["URL de acceso"] && (
                      <a className="text-sm text-link" href={c.fields["URL de acceso"]} target="_blank" rel="noreferrer">
                        Abrir →
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Formularios */}
        <section className="grid gap-6 md:grid-cols-2">
          <FormTarea />
          <FormCredencial />
        </section>

        <footer className="pt-4 text-center text-sm text-grayMuted">
          ✱ Laura G.Arias · SEO Local &amp; Webs con propósito
        </footer>
      </main>
    </div>
  );
}
