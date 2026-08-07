"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { exigirAdmin } from "@/lib/sesion";

export type Resultado = { error: string | null; ok: string | null };

function traducirError(codigo: string | undefined, mensaje: string): string {
  switch (codigo) {
    case "23P01":
      return "Ese horario se pisa con otro que ya existe.";
    case "23514":
      return "Revisá los datos: la hora de fin tiene que ser posterior a la de inicio y el precio no puede ser negativo.";
    default:
      return mensaje || "No se pudo completar la operación.";
  }
}

function refrescar() {
  revalidatePath("/admin");
  revalidatePath("/admin/turnos");
  revalidatePath("/horarios");
  revalidatePath("/mis-turnos");
}

/** Normaliza "15:00" o "15:00:00" a "15:00:00". */
function aHora(valor: FormDataEntryValue | null): string {
  const s = String(valor ?? "").trim();
  return s.length === 5 ? `${s}:00` : s;
}

export async function crearHorario(
  _previo: Resultado,
  datos: FormData,
): Promise<Resultado> {
  await exigirAdmin();

  const fecha = String(datos.get("fecha") ?? "").trim();
  const hora_inicio = aHora(datos.get("hora_inicio"));
  const hora_fin = aHora(datos.get("hora_fin"));
  const precio = Number(datos.get("precio"));
  const notas = String(datos.get("notas") ?? "").trim() || null;

  if (!fecha || !hora_inicio || !hora_fin) {
    return { error: "Completá fecha, hora de inicio y hora de fin.", ok: null };
  }
  if (!Number.isFinite(precio) || precio < 0) {
    return { error: "El precio tiene que ser un número válido.", ok: null };
  }
  if (hora_fin <= hora_inicio) {
    return { error: "La hora de fin tiene que ser posterior a la de inicio.", ok: null };
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from("horarios")
    .insert({ fecha, hora_inicio, hora_fin, precio, notas });

  if (error) return { error: traducirError(error.code, error.message), ok: null };

  refrescar();
  return { error: null, ok: "Horario creado." };
}

export async function editarHorario(
  _previo: Resultado,
  datos: FormData,
): Promise<Resultado> {
  await exigirAdmin();

  const id = String(datos.get("id") ?? "");
  const fecha = String(datos.get("fecha") ?? "").trim();
  const hora_inicio = aHora(datos.get("hora_inicio"));
  const hora_fin = aHora(datos.get("hora_fin"));
  const precio = Number(datos.get("precio"));
  const notas = String(datos.get("notas") ?? "").trim() || null;

  if (!id) return { error: "Falta el horario.", ok: null };
  if (hora_fin <= hora_inicio) {
    return { error: "La hora de fin tiene que ser posterior a la de inicio.", ok: null };
  }
  if (!Number.isFinite(precio) || precio < 0) {
    return { error: "El precio tiene que ser un número válido.", ok: null };
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from("horarios")
    .update({ fecha, hora_inicio, hora_fin, precio, notas })
    .eq("id", id);

  if (error) return { error: traducirError(error.code, error.message), ok: null };

  refrescar();
  return { error: null, ok: "Horario actualizado." };
}

export async function borrarHorario(
  _previo: Resultado,
  datos: FormData,
): Promise<Resultado> {
  await exigirAdmin();
  const id = String(datos.get("id") ?? "");

  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("horarios").delete().eq("id", id);

  // El trigger proteger_horario_con_turnos frena el borrado si hay turno vivo.
  if (error) return { error: traducirError(error.code, error.message), ok: null };

  refrescar();
  return { error: null, ok: "Horario borrado." };
}

export async function alternarBloqueo(
  _previo: Resultado,
  datos: FormData,
): Promise<Resultado> {
  await exigirAdmin();
  const id = String(datos.get("id") ?? "");
  const bloquear = datos.get("bloquear") === "1";

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("set_bloqueo_horario", {
    p_horario_id: id,
    p_bloquear: bloquear,
  });

  if (error) return { error: traducirError(error.code, error.message), ok: null };

  refrescar();
  return {
    error: null,
    ok: bloquear ? "Horario bloqueado." : "Horario liberado.",
  };
}

export async function cancelarTurnoAdmin(
  _previo: Resultado,
  datos: FormData,
): Promise<Resultado> {
  await exigirAdmin();
  const turnoId = String(datos.get("turno_id") ?? "");

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("cancelar_turno", {
    p_turno_id: turnoId,
  });

  if (error) return { error: traducirError(error.code, error.message), ok: null };

  refrescar();
  return { error: null, ok: "Turno cancelado. El horario volvió a estar disponible." };
}

export async function completarTurno(
  _previo: Resultado,
  datos: FormData,
): Promise<Resultado> {
  await exigirAdmin();
  const turnoId = String(datos.get("turno_id") ?? "");

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("completar_turno", {
    p_turno_id: turnoId,
  });

  if (error) return { error: traducirError(error.code, error.message), ok: null };

  refrescar();
  return { error: null, ok: "Turno marcado como completado." };
}

export async function guardarConfiguracion(
  _previo: Resultado,
  datos: FormData,
): Promise<Resultado> {
  await exigirAdmin();

  const precio_default = Number(datos.get("precio_default"));
  const duracion_default_min = Number(datos.get("duracion_default_min"));

  if (!Number.isFinite(precio_default) || precio_default < 0) {
    return { error: "El precio tiene que ser un número válido.", ok: null };
  }
  if (!Number.isInteger(duracion_default_min) || duracion_default_min <= 0) {
    return { error: "La duración tiene que ser un número entero de minutos.", ok: null };
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase
    .from("configuracion")
    .update({ precio_default, duracion_default_min, updated_at: new Date().toISOString() })
    .eq("id", true);

  if (error) return { error: traducirError(error.code, error.message), ok: null };

  revalidatePath("/admin");
  revalidatePath("/admin/configuracion");
  return { error: null, ok: "Configuración guardada." };
}
