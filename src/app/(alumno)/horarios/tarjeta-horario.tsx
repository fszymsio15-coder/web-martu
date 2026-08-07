"use client";

import { useActionState } from "react";
import { reservarTurno, type Resultado } from "../acciones";
import { Aviso, Boton, Precio } from "@/components/ui";
import { formatearPrecio, formatearRango } from "@/lib/fechas";
import type { Horario } from "@/lib/tipos";

const INICIAL: Resultado = { error: null, ok: null };

export function TarjetaHorario({ horario }: { horario: Horario }) {
  const [estado, accion] = useActionState(reservarTurno, INICIAL);

  return (
    <li className="rounded-sm bg-white ring-1 ring-tinta/10">
      <form action={accion}>
        <input type="hidden" name="horario_id" value={horario.id} />

        <div className="flex items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="titulo text-2xl text-tinta">
              {formatearRango(horario.hora_inicio, horario.hora_fin)}
            </p>
            <p className="mt-1.5 text-sm">
              <Precio>{formatearPrecio(horario.precio)}</Precio>
            </p>
            {horario.notas && (
              <p className="mt-2 text-sm text-tinta-suave">{horario.notas}</p>
            )}
          </div>
          <Boton type="submit" cargando="Reservando…">
            Reservar
          </Boton>
        </div>

        {estado.error && (
          <div className="px-4 pb-4">
            <Aviso>{estado.error}</Aviso>
          </div>
        )}
      </form>
    </li>
  );
}
