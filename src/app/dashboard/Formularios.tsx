"use client";

import { useEffect, useRef } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { crearTareaCliente, crearCredencial, type EstadoForm } from "./actions";

function Enviar({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending ? "Guardando…" : children}
    </button>
  );
}

export function FormTarea() {
  const [estado, action] = useFormState<EstadoForm, FormData>(crearTareaCliente, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado.ok) ref.current?.reset();
  }, [estado.ok]);

  return (
    <form ref={ref} action={action} className="card space-y-4">
      <h3 className="display text-2xl text-pink">Pedir una tarea</h3>
      <p className="text-sm text-grayText">Cuéntame qué necesitas y entra directo en mi lista de trabajo.</p>
      <div>
        <label className="label" htmlFor="titulo">¿Qué necesitas?</label>
        <input id="titulo" name="titulo" required className="input" placeholder="Ej.: Actualizar el horario en Google" />
      </div>
      <div>
        <label className="label" htmlFor="descripcion">Detalles (opcional)</label>
        <textarea id="descripcion" name="descripcion" rows={3} className="input" placeholder="Todo lo que me ayude a hacerlo bien a la primera." />
      </div>
      <div>
        <label className="label" htmlFor="prioridad">Prioridad</label>
        <select id="prioridad" name="prioridad" className="input" defaultValue="Media">
          <option>Alta</option>
          <option>Media</option>
          <option>Baja</option>
        </select>
      </div>
      {estado.error && <p className="text-sm font-semibold text-pink">{estado.error}</p>}
      {estado.ok && <p className="text-sm font-semibold text-indigo">¡Recibido! Ya está en mi lista. ✱</p>}
      <Enviar>Enviar tarea</Enviar>
    </form>
  );
}

export function FormCredencial() {
  const [estado, action] = useFormState<EstadoForm, FormData>(crearCredencial, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado.ok) ref.current?.reset();
  }, [estado.ok]);

  return (
    <form ref={ref} action={action} className="card space-y-4">
      <h3 className="display text-2xl text-pink">Darme un acceso</h3>
      <p className="text-sm text-grayText">
        Guarda aquí los accesos que necesito (web, Google, redes…). Quedan en tu ficha privada.
      </p>
      <div>
        <label className="label" htmlFor="servicio">Servicio o plataforma</label>
        <input id="servicio" name="servicio" required className="input" placeholder="Ej.: WordPress, Google Business…" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="usuario">Usuario / email</label>
          <input id="usuario" name="usuario" className="input" placeholder="usuario" />
        </div>
        <div>
          <label className="label" htmlFor="contrasena">Contraseña</label>
          <input id="contrasena" name="contrasena" className="input" placeholder="contraseña" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="url">URL de acceso (opcional)</label>
        <input id="url" name="url" type="url" className="input" placeholder="https://…" />
      </div>
      {estado.error && <p className="text-sm font-semibold text-pink">{estado.error}</p>}
      {estado.ok && <p className="text-sm font-semibold text-indigo">¡Guardado! Gracias. ✱</p>}
      <Enviar>Guardar acceso</Enviar>
    </form>
  );
}
