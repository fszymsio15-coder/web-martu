"use client";

import { useActionState } from "react";
import { guardarConfiguracion, type Resultado } from "../acciones";
import { Aviso, Boton, Campo } from "@/components/ui";
import type { Configuracion } from "@/lib/tipos";

const INICIAL: Resultado = { error: null, ok: null };

export function FormularioConfiguracion({ config }: { config: Configuracion }) {
  const [estado, accion] = useActionState(guardarConfiguracion, INICIAL);

  return (
    <form
      action={accion}
      className="space-y-5 rounded-sm bg-white p-4 ring-1 ring-tinta/10"
    >
      <Campo
        etiqueta="Precio default de la clase"
        name="precio_default"
        type="number"
        min={0}
        step="1"
        required
        defaultValue={Number(config.precio_default)}
        ayuda="Es el precio con el que viene precargado el formulario al publicar un horario nuevo. No cambia los horarios ya publicados."
      />

      <Campo
        etiqueta="Duración default (minutos)"
        name="duracion_default_min"
        type="number"
        min={1}
        step="1"
        required
        defaultValue={config.duracion_default_min}
        ayuda="Al elegir la hora de inicio, la hora de fin se completa sola con esta duración."
      />

      {estado.error && <Aviso>{estado.error}</Aviso>}
      {estado.ok && <Aviso tipo="ok">{estado.ok}</Aviso>}

      <Boton type="submit" cargando="Guardando…">
        Guardar
      </Boton>
    </form>
  );
}
