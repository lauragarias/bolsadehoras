"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { darAccesoCliente, crearTareaAdmin, type EstadoAdmin } from "./actions";

export type BolsaVista = {
  nombre: string;
  porcentaje: number;
  restantes: string;
  consumido: string;
  contratadas: string;
  vence: string;
};
export type ClienteVista = {
  id: string;
  nombre: string;
  emailAcceso: string;
  tieneAcceso: boolean;
  bolsas: BolsaVista[];
};

function barColor(p: number) {
  if (p >= 90) return "bg-pink";
  if (p >= 70) return "bg-yellow";
  return "bg-indigo";
}

function Guardar({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-outline" disabled={pending}>
      {pending ? "Guardando…" : children}
    </button>
  );
}

export function AdminClienteCard({ cliente }: { cliente: ClienteVista }) {
  const [abierto, setAbierto] = useState(false);
  const [acceso, accionAcceso] = useFormState<EstadoAdmin, FormData>(darAccesoCliente, {});
  const [tarea, accionTarea] = useFormState<EstadoAdmin, FormData>(crearTareaAdmin, {});

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-navy">{cliente.nombre}</p>
          <p className="text-xs text-grayText">
            {cliente.tieneAcceso ? (
              <span className="text-indigo">● Acceso activo · {cliente.emailAcceso}</span>
            ) : (
              <span className="text-pink">● Sin acceso al portal</span>
            )}
          </p>
        </div>
        <button onClick={() => setAbierto((v) => !v)} className="text-sm text-link">
          {abierto ? "Cerrar" : "Gestionar"}
        </button>
      </div>

      {/* Bolsas */}
      <div className="mt-4 space-y-3">
        {cliente.bolsas.length === 0 ? (
          <p className="text-sm text-grayMuted">Sin bolsa de horas.</p>
        ) : (
          cliente.bolsas.map((b, i) => (
            <div key={i}>
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-navy">{b.restantes} restantes</span>
                <span className="text-grayText">{b.consumido} / {b.contratadas}</span>
              </div>
              <div className="mt-1 h-3 w-full overflow-hidden rounded-pill bg-base">
                <div className={`h-full rounded-pill ${barColor(b.porcentaje)}`} style={{ width: `${b.porcentaje}%` }} />
              </div>
              <p className="mt-0.5 text-xs text-grayText">{b.porcentaje}% · vence {b.vence}</p>
            </div>
          ))
        )}
      </div>

      {/* Panel de gestión */}
      {abierto && (
        <div className="mt-5 space-y-5 border-t border-base pt-5">
          {/* Dar acceso */}
          <form action={accionAcceso} className="space-y-2">
            <input type="hidden" name="clienteId" value={cliente.id} />
            <p className="label">Dar / reiniciar acceso al portal</p>
            <input name="email" type="email" required className="input" placeholder="email de acceso" defaultValue={cliente.emailAcceso} />
            <input name="password" type="text" required className="input" placeholder="contraseña (mín. 6)" />
            {acceso.error && <p className="text-sm font-semibold text-pink">{acceso.error}</p>}
            {acceso.ok && <p className="text-sm font-semibold text-indigo">Acceso guardado ✱</p>}
            <Guardar>Guardar acceso</Guardar>
          </form>

          {/* Tarea rápida */}
          <form action={accionTarea} className="space-y-2">
            <input type="hidden" name="clienteId" value={cliente.id} />
            <p className="label">Crear tarea para este cliente</p>
            <input name="titulo" required className="input" placeholder="Título de la tarea" />
            {tarea.error && <p className="text-sm font-semibold text-pink">{tarea.error}</p>}
            {tarea.ok && <p className="text-sm font-semibold text-indigo">Tarea creada ✱</p>}
            <Guardar>Crear tarea</Guardar>
          </form>
        </div>
      )}
    </div>
  );
}
