"use client";

import { useActionState } from "react";
import {
  cancelarTurnoAdmin,
  completarTurno,
  type Resultado,
} from "../acciones";
import { Aviso, Boton, Insignia, Precio } from "@/components/ui";
import {
  formatearFecha,
  formatearPrecio,
  formatearRango,
  yaPaso,
} from "@/lib/fechas";
import type { TurnoCompleto } from "@/lib/tipos";

const INICIAL: Resultado = { error: null, ok: null };

export function FilaTurnoAdmin({ turno }: { turno: TurnoCompleto }) {
  const [cancelacion, accionCancelar] = useActionState(
    cancelarTurnoAdmin,
    INICIAL,
  );
  const [completado, accionCompletar] = useActionState(completarTurno, INICIAL);

  const { horario, alumno } = turno;
  const error = cancelacion.error ?? completado.error;
  const activo = turno.estado === "reservado";
  const paso = yaPaso(horario.fecha, horario.hora_fin);

  return (
    <li className="rounded-sm bg-white p-4 ring-1 ring-tinta/10">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="epigrafe text-tinta-tenue">
            {formatearFecha(horario.fecha)}
          </p>
          <p className="titulo mt-1 text-2xl text-tinta">
            {formatearRango(horario.hora_inicio, horario.hora_fin)}
          </p>
          <p className="mt-1.5 text-sm">
            <Precio>{formatearPrecio(horario.precio)}</Precio>
          </p>
        </div>
        <Insignia estado={turno.estado} />
      </div>

      <div className="mt-4 rounded-sm bg-crema p-3 text-sm">
        <p className="epigrafe mb-1.5 text-tinta-tenue">Alumno</p>
        <p className="font-bold text-tinta">{alumno.nombre}</p>
        <p className="break-all">
          <a
            href={`mailto:${alumno.email}`}
            className="text-tinta-suave underline decoration-amarillo decoration-2 underline-offset-2"
          >
            {alumno.email}
          </a>
        </p>
        {alumno.telefono && (
          <p>
            <a
              href={`tel:${alumno.telefono}`}
              className="text-tinta-suave underline decoration-amarillo decoration-2 underline-offset-2"
            >
              {alumno.telefono}
            </a>
          </p>
        )}
      </div>

      {activo && (
        <div className="mt-3 flex flex-wrap gap-2">
          {paso && (
            <form action={accionCompletar}>
              <input type="hidden" name="turno_id" value={turno.id} />
              <Boton type="submit" className="px-3 py-1.5" cargando="…">
                Marcar completado
              </Boton>
            </form>
          )}
          <form action={accionCancelar}>
            <input type="hidden" name="turno_id" value={turno.id} />
            <Boton
              variante="peligro"
              type="submit"
              className="px-3 py-1.5"
              cargando="Cancelando…"
            >
              Cancelar turno
            </Boton>
          </form>
        </div>
      )}

      {error && (
        <div className="mt-3">
          <Aviso>{error}</Aviso>
        </div>
      )}
    </li>
  );
}
