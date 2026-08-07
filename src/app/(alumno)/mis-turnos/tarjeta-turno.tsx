"use client";

import { useActionState } from "react";
import { cancelarMiTurno, type Resultado } from "../acciones";
import { Aviso, Boton, Insignia, Precio } from "@/components/ui";
import {
  alumnoPuedeCancelar,
  formatearFecha,
  formatearPrecio,
  formatearRango,
} from "@/lib/fechas";
import { MARCA, TELEFONO_LINK } from "@/lib/marca";
import type { TurnoConHorario } from "@/lib/tipos";

const INICIAL: Resultado = { error: null, ok: null };

export function TarjetaTurno({
  turno,
  proximo,
}: {
  turno: TurnoConHorario;
  proximo: boolean;
}) {
  const [estado, accion] = useActionState(cancelarMiTurno, INICIAL);
  const { horario } = turno;

  const cancelable =
    proximo &&
    turno.estado === "reservado" &&
    alumnoPuedeCancelar(horario.fecha, horario.hora_inicio);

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

      {cancelable && (
        <form action={accion} className="mt-4">
          <input type="hidden" name="turno_id" value={turno.id} />
          <Boton variante="peligro" type="submit" cargando="Cancelando…">
            Cancelar turno
          </Boton>
        </form>
      )}

      {proximo && turno.estado === "reservado" && !cancelable && (
        <p className="mt-3 text-xs leading-relaxed text-tinta-tenue">
          Ya no se puede cancelar online: faltan menos de 24 horas. Escribile a{" "}
          {MARCA.profesora} al{" "}
          <a
            href={`tel:${TELEFONO_LINK}`}
            className="font-bold text-tinta underline decoration-amarillo decoration-2 underline-offset-2"
          >
            {MARCA.telefono}
          </a>
          .
        </p>
      )}

      {estado.error && (
        <div className="mt-3">
          <Aviso>{estado.error}</Aviso>
        </div>
      )}
    </li>
  );
}
