"use client";

import { useActionState, useState } from "react";
import {
  alternarBloqueo,
  borrarHorario,
  editarHorario,
  type Resultado,
} from "./acciones";
import { Aviso, Boton, Campo, Insignia, Precio } from "@/components/ui";
import { formatearPrecio, formatearRango } from "@/lib/fechas";
import type { Horario } from "@/lib/tipos";

const INICIAL: Resultado = { error: null, ok: null };

export function FilaHorario({
  horario,
  alumno,
}: {
  horario: Horario;
  /** Nombre del alumno que lo reservó, si está reservado. */
  alumno?: string;
}) {
  const [editando, setEditando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  const [edicion, accionEditar] = useActionState(editarHorario, INICIAL);
  const [borrado, accionBorrar] = useActionState(borrarHorario, INICIAL);
  const [bloqueo, accionBloquear] = useActionState(alternarBloqueo, INICIAL);

  const error = edicion.error ?? borrado.error ?? bloqueo.error;
  const bloqueado = horario.estado === "bloqueado";
  const reservado = horario.estado === "reservado";

  return (
    <li className="rounded-sm bg-white p-4 ring-1 ring-tinta/10">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="titulo text-2xl text-tinta">
            {formatearRango(horario.hora_inicio, horario.hora_fin)}
          </p>
          <p className="mt-1.5 text-sm text-tinta-suave">
            <Precio>{formatearPrecio(horario.precio)}</Precio>
            {alumno && <> · reservado por {alumno}</>}
          </p>
          {horario.notas && (
            <p className="mt-2 text-sm text-tinta-tenue">{horario.notas}</p>
          )}
        </div>
        <Insignia estado={horario.estado} />
      </div>

      {!editando && !confirmando && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Boton
            variante="secundario"
            className="px-3 py-1.5"
            onClick={() => setEditando(true)}
          >
            Editar
          </Boton>

          <form action={accionBloquear}>
            <input type="hidden" name="id" value={horario.id} />
            <input type="hidden" name="bloquear" value={bloqueado ? "0" : "1"} />
            <Boton
              variante="secundario"
              type="submit"
              className="px-3 py-1.5"
              cargando="…"
            >
              {bloqueado ? "Liberar" : "Bloquear"}
            </Boton>
          </form>

          <Boton
            variante="peligro"
            className="px-3 py-1.5"
            onClick={() => setConfirmando(true)}
          >
            Borrar
          </Boton>
        </div>
      )}

      {reservado && !editando && !confirmando && (
        <p className="mt-2.5 border-l-2 border-amarillo pl-2 text-xs text-tinta-suave">
          Si lo bloqueás, se cancela el turno del alumno.
        </p>
      )}

      {confirmando && (
        <div className="mt-3 space-y-2 rounded-sm bg-rose-50 p-3 ring-1 ring-rose-200">
          <p className="text-sm text-rose-900">
            ¿Seguro que querés borrar este horario?
          </p>
          <div className="flex gap-2">
            <form action={accionBorrar}>
              <input type="hidden" name="id" value={horario.id} />
              <Boton
                variante="peligro"
                type="submit"
                className="px-3 py-1.5"
                cargando="Borrando…"
              >
                Sí, borrar
              </Boton>
            </form>
            <Boton
              variante="secundario"
              className="px-3 py-1.5"
              onClick={() => setConfirmando(false)}
            >
              No
            </Boton>
          </div>
        </div>
      )}

      {editando && (
        <form
          action={accionEditar}
          className="mt-4 space-y-3 border-t-2 border-amarillo pt-4"
        >
          <input type="hidden" name="id" value={horario.id} />
          <Campo
            etiqueta="Fecha"
            name="fecha"
            type="date"
            defaultValue={horario.fecha}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Campo
              etiqueta="Desde"
              name="hora_inicio"
              type="time"
              defaultValue={horario.hora_inicio.slice(0, 5)}
              required
            />
            <Campo
              etiqueta="Hasta"
              name="hora_fin"
              type="time"
              defaultValue={horario.hora_fin.slice(0, 5)}
              required
            />
          </div>
          <Campo
            etiqueta="Precio"
            name="precio"
            type="number"
            min={0}
            step="1"
            defaultValue={Number(horario.precio)}
            required
          />
          <Campo
            etiqueta="Nota para el alumno"
            name="notas"
            defaultValue={horario.notas ?? ""}
          />
          <div className="flex gap-2">
            <Boton type="submit" className="px-3 py-1.5" cargando="Guardando…">
              Guardar
            </Boton>
            <Boton
              type="button"
              variante="secundario"
              className="px-3 py-1.5"
              onClick={() => setEditando(false)}
            >
              Cancelar
            </Boton>
          </div>
        </form>
      )}

      {error && (
        <div className="mt-3">
          <Aviso>{error}</Aviso>
        </div>
      )}
    </li>
  );
}
