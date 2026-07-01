"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type ClienteTimer = {
  id: string;
  nombre: string;
  bolsas: { id: string; nombre: string; restantesSeg: number }[];
  tareas: { id: string; titulo: string }[];
};

function reloj(seg: number) {
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = seg % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export function Cronometro({ clientes }: { clientes: ClienteTimer[] }) {
  const router = useRouter();
  const [clienteId, setClienteId] = useState(clientes[0]?.id || "");
  const [bolsaId, setBolsaId] = useState("");
  const [tareaId, setTareaId] = useState("");
  const [notas, setNotas] = useState("");

  const [corriendo, setCorriendo] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [preguntar, setPreguntar] = useState(false);
  const inicioRef = useRef<Date | null>(null);

  const cliente = useMemo(() => clientes.find((c) => c.id === clienteId), [clientes, clienteId]);

  // Al cambiar de cliente, preseleccionar su primera bolsa y limpiar tarea
  useEffect(() => {
    setBolsaId(cliente?.bolsas[0]?.id || "");
    setTareaId("");
  }, [clienteId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tic-tac
  useEffect(() => {
    if (!corriendo) return;
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [corriendo]);

  function play() {
    if (!inicioRef.current) inicioRef.current = new Date();
    setCorriendo(true);
    setMensaje(null);
    setPreguntar(false);
  }

  // Si vas a empezar "en blanco" (sin tarea ni notas), pregunta en qué trabajas.
  function intentarEmpezar() {
    if (segundos === 0 && !tareaId && !notas.trim()) {
      setPreguntar(true);
      return;
    }
    play();
  }
  function pausa() {
    setCorriendo(false);
  }
  function reset() {
    setCorriendo(false);
    setSegundos(0);
    inicioRef.current = null;
  }

  async function guardar() {
    if (!clienteId || !bolsaId) {
      setMensaje("Elige cliente y bolsa de horas.");
      return;
    }
    if (segundos < 1) {
      setMensaje("El cronómetro está a cero.");
      return;
    }
    setGuardando(true);
    setMensaje(null);
    try {
      const res = await fetch("/api/sesiones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clienteId,
          bolsaId,
          tareaId: tareaId || undefined,
          inicio: inicioRef.current?.toISOString(),
          fin: new Date().toISOString(),
          segundos,
          notas: notas || undefined,
          etiqueta: `${cliente?.nombre || "Cliente"} · ${reloj(segundos)}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error");
      setMensaje("✱ Sesión guardada y descontada de la bolsa.");
      reset();
      setNotas("");
      router.refresh(); // actualiza las barras de consumo
    } catch (e: any) {
      setMensaje(e.message || "No se pudo guardar.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="card bg-navy text-white">
      <h2 className="display text-3xl text-yellow">Cronómetro</h2>
      <p className="mb-4 text-sm text-white/70">Asigna tu tiempo a un cliente y se descuenta de su bolsa.</p>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="label text-white/80">Cliente</label>
          <select className="input text-ink" value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label text-white/80">Bolsa de horas</label>
          <select className="input text-ink" value={bolsaId} onChange={(e) => setBolsaId(e.target.value)}>
            {cliente?.bolsas.length ? (
              cliente.bolsas.map((b) => (
                <option key={b.id} value={b.id}>{b.nombre}</option>
              ))
            ) : (
              <option value="">— sin bolsa activa —</option>
            )}
          </select>
        </div>
        <div>
          <label className="label text-white/80">Tarea (opcional)</label>
          <select className="input text-ink" value={tareaId} onChange={(e) => setTareaId(e.target.value)}>
            <option value="">— sin tarea —</option>
            {cliente?.tareas.map((t) => (
              <option key={t.id} value={t.id}>{t.titulo}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <input
          className="input text-ink"
          placeholder="Notas de la sesión (opcional)"
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="font-display text-6xl leading-none text-white tabular-nums">{reloj(segundos)}</p>
        <div className="flex flex-wrap gap-3">
          {!corriendo ? (
            <button onClick={intentarEmpezar} className="btn-primary">▶ {segundos > 0 ? "Reanudar" : "Empezar"}</button>
          ) : (
            <button onClick={pausa} className="btn-secondary">⏸ Pausar</button>
          )}
          <button onClick={guardar} disabled={guardando || segundos < 1} className="btn-outline border-white text-white hover:bg-white hover:text-navy">
            {guardando ? "Guardando…" : "⏹ Guardar"}
          </button>
          <button onClick={reset} className="btn-outline border-white/40 text-white/70 hover:bg-white/10 hover:text-white">
            Descartar
          </button>
        </div>
      </div>

      {mensaje && <p className="mt-3 text-sm font-semibold text-yellow">{mensaje}</p>}

      {/* Popup: ¿en qué estás trabajando? (al empezar sin especificar) */}
      {preguntar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-ink shadow-xl">
            <h3 className="display text-3xl text-pink">¿En qué estás trabajando?</h3>
            <p className="mt-1 text-sm text-grayText">
              Apúntalo para que la sesión de <strong>{cliente?.nombre || "este cliente"}</strong> quede con contexto. Puedes empezar igual si prefieres.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="label">Lo que vas a hacer</label>
                <input
                  autoFocus
                  className="input"
                  placeholder="Ej.: Optimizar la ficha de Google"
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") play();
                  }}
                />
              </div>
              {cliente?.tareas.length ? (
                <div>
                  <label className="label">…o vincúlalo a una tarea (opcional)</label>
                  <select className="input" value={tareaId} onChange={(e) => setTareaId(e.target.value)}>
                    <option value="">— sin tarea —</option>
                    {cliente.tareas.map((t) => (
                      <option key={t.id} value={t.id}>{t.titulo}</option>
                    ))}
                  </select>
                </div>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button onClick={() => setPreguntar(false)} className="btn-outline">Cancelar</button>
              <button onClick={play} className="btn-secondary">Empezar sin especificar</button>
              <button onClick={play} className="btn-primary">Empezar ▶</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
