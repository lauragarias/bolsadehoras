import { type BolsaResumen, formatDuracion } from "@/lib/airtable";

function color(porcentaje: number) {
  if (porcentaje >= 90) return { barra: "bg-pink", texto: "text-pink" };
  if (porcentaje >= 70) return { barra: "bg-yellow", texto: "text-navy" };
  return { barra: "bg-indigo", texto: "text-indigo" };
}

function fecha(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
}

/** Tarjeta visual de una bolsa de horas con barra de consumo. */
export function BolsaHoras({ bolsa }: { bolsa: BolsaResumen }) {
  const c = color(bolsa.porcentaje);
  return (
    <div className="card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="display text-3xl text-pink">Tu bolsa de horas</h3>
          {bolsa.estado && (
            <span className="mt-1 inline-block rounded-pill bg-base px-3 py-0.5 text-xs font-semibold text-grayText">
              {bolsa.estado}
            </span>
          )}
        </div>
        <div className="text-right">
          <p className="display text-5xl leading-none text-navy">{formatDuracion(bolsa.restantesSeg)}</p>
          <p className="text-sm text-grayText">te quedan</p>
        </div>
      </div>

      <div className="mt-5">
        <div className="h-4 w-full overflow-hidden rounded-pill bg-base">
          <div
            className={`h-full rounded-pill ${c.barra} transition-all`}
            style={{ width: `${bolsa.porcentaje}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-sm">
          <span className={`font-semibold ${c.texto}`}>{bolsa.porcentaje}% consumido</span>
          <span className="text-grayText">
            {formatDuracion(bolsa.consumidasSeg)} de {formatDuracion(bolsa.contratadasSeg)}
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-base2 px-4 py-3">
          <p className="text-grayText">Contratadas</p>
          <p className="font-semibold text-navy">{formatDuracion(bolsa.contratadasSeg)}</p>
        </div>
        <div className="rounded-2xl bg-base2 px-4 py-3">
          <p className="text-grayText">Vence</p>
          <p className="font-semibold text-navy">{fecha(bolsa.vencimiento)}</p>
        </div>
      </div>
    </div>
  );
}
