"use client";

import { useActionState, useState } from "react";
import { crearHorario, type Resultado } from "./acciones";
import { Aviso, Boton, Campo, Tarjeta } from "@/components/ui";
import { hoyLocal, sumarMinutos } from "@/lib/fechas";

const INICIAL: Resultado = { error: null, ok: null };

export function NuevoHorario({
  precioDefault,
  duracionDefault,
}: {
  precioDefault: string;
  duracionDefault: number;
}) {
  const [estado, accion] = useActionState(crearHorario, INICIAL);
  const [abierto, setAbierto] = useState(false);
  const [inicio, setInicio] = useState("");
  const [fin, setFin] = useState("");

  if (!abierto) {
    return (
      <button
        onClick={() => setAbierto(true)}
        className="epigrafe w-full rounded-sm border-2 border-dashed border-tinta/25 px-4 py-3.5 text-tinta-suave transition hover:border-amarillo-oscuro hover:bg-amarillo/15 hover:text-tinta"
      >
        + Publicar un horario
      </button>
    );
  }

  return (
    <Tarjeta>
      <h2 className="titulo mb-4 text-2xl text-tinta">Nuevo horario</h2>

      <form action={accion} className="space-y-3">
        <Campo etiqueta="Fecha" name="fecha" type="date" min={hoyLocal()} required />

        <div className="grid grid-cols-2 gap-3">
          <Campo
            etiqueta="Desde"
            name="hora_inicio"
            type="time"
            required
            value={inicio}
            onChange={(e) => {
              const v = e.target.value;
              setInicio(v);
              // Autocompleta el fin con la duración configurada; se puede pisar.
              if (v) setFin(sumarMinutos(v, duracionDefault));
            }}
          />
          <Campo
            etiqueta="Hasta"
            name="hora_fin"
            type="time"
            required
            value={fin}
            onChange={(e) => setFin(e.target.value)}
          />
        </div>

        <Campo
          etiqueta="Precio"
          name="precio"
          type="number"
          min={0}
          step="1"
          required
          defaultValue={precioDefault}
          ayuda="Se completa con el precio default, pero podés cambiarlo para esta clase."
        />

        <Campo
          etiqueta="Nota para el alumno"
          name="notas"
          ayuda="Opcional. Por ejemplo: “solo repaso de álgebra”."
        />

        {estado.error && <Aviso>{estado.error}</Aviso>}
        {estado.ok && <Aviso tipo="ok">{estado.ok}</Aviso>}

        <div className="flex gap-2">
          <Boton type="submit" cargando="Guardando…">
            Publicar
          </Boton>
          <Boton
            type="button"
            variante="secundario"
            onClick={() => setAbierto(false)}
          >
            Cerrar
          </Boton>
        </div>
      </form>
    </Tarjeta>
  );
}
