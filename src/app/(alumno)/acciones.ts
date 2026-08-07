"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { avisarWhatsapp } from "@/lib/callmebot";
import { formatearFecha, formatearRango } from "@/lib/fechas";

export type Resultado = { error: string | null; ok: string | null };

/**
 * Traduce un error de Postgres a algo que un alumno pueda entender.
 * El caso interesante es 23505: es la violación del índice único
 * `turnos_horario_activo_unico`, o sea que dos personas reservaron el mismo
 * horario al mismo tiempo y esta es la que perdió la carrera.
 */
function traducirError(codigo: string | undefined, mensaje: string): string {
  if (codigo === "23505") {
    return "Alguien reservó ese horario justo antes que vos. Elegí otro.";
  }
  return mensaje || "No se pudo completar la operación. Probá de nuevo.";
}

export async function reservarTurno(
  _previo: Resultado,
  datos: FormData,
): Promise<Resultado> {
  const horarioId = String(datos.get("horario_id") ?? "");
  if (!horarioId) return { error: "Falta el horario.", ok: null };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("reservar_turno", {
    p_horario_id: horarioId,
  });

  if (error) {
    return { error: traducirError(error.code, error.message), ok: null };
  }

  // Aviso por WhatsApp de que se reservó un turno. Es un "extra": si algo
  // acá adentro falla, no tiene que tirar abajo la reserva ya confirmada.
  try {
    const [{ data: horario }, { data: datosUsuario }] = await Promise.all([
      supabase
        .from("horarios")
        .select("fecha, hora_inicio, hora_fin")
        .eq("id", horarioId)
        .single(),
      supabase.auth.getUser(),
    ]);

    let nombreAlumno = "Un alumno";
    if (datosUsuario.user) {
      const { data: perfil } = await supabase
        .from("profiles")
        .select("nombre")
        .eq("id", datosUsuario.user.id)
        .single();
      if (perfil?.nombre) nombreAlumno = perfil.nombre;
    }

    if (horario) {
      const mensaje =
        `📅 Nuevo turno reservado\n` +
        `Alumno: ${nombreAlumno}\n` +
        `Día: ${formatearFecha(horario.fecha)}\n` +
        `Hora: ${formatearRango(horario.hora_inicio, horario.hora_fin)}`;
      await avisarWhatsapp(mensaje);
    }
  } catch (avisoError) {
    console.error("No se pudo armar/mandar el aviso de WhatsApp", avisoError);
  }

  revalidatePath("/horarios");
  revalidatePath("/mis-turnos");
  // Lo mandamos a "Mis turnos" para que vea la reserva hecha, en vez de
  // dejarlo mirando una lista de la que el horario acaba de desaparecer.
  redirect("/mis-turnos?reservado=1");
}

export async function cancelarMiTurno(
  _previo: Resultado,
  datos: FormData,
): Promise<Resultado> {
  const turnoId = String(datos.get("turno_id") ?? "");
  if (!turnoId) return { error: "Falta el turno.", ok: null };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("cancelar_turno", {
    p_turno_id: turnoId,
  });

  if (error) {
    return { error: traducirError(error.code, error.message), ok: null };
  }

  revalidatePath("/horarios");
  revalidatePath("/mis-turnos");
  return { error: null, ok: "Turno cancelado." };
}
