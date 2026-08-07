export type Rol = "admin" | "alumno";
export type EstadoHorario = "disponible" | "reservado" | "bloqueado";
export type EstadoTurno = "reservado" | "completado" | "cancelado";

export type Perfil = {
  id: string;
  nombre: string;
  email: string;
  telefono: string | null;
  rol: Rol;
  created_at: string;
};

export type Horario = {
  id: string;
  /** "YYYY-MM-DD" */
  fecha: string;
  /** "HH:MM:SS" */
  hora_inicio: string;
  /** "HH:MM:SS" */
  hora_fin: string;
  /** numeric(10,2) — supabase-js lo devuelve como string */
  precio: string;
  estado: EstadoHorario;
  notas: string | null;
  created_at: string;
};

export type Turno = {
  id: string;
  horario_id: string;
  alumno_id: string;
  estado: EstadoTurno;
  fecha_reserva: string;
  cancelado_at: string | null;
  cancelado_por: string | null;
  notas_admin: string | null;
};

export type Configuracion = {
  id: boolean;
  precio_default: string;
  duracion_default_min: number;
  updated_at: string;
};

/** Turno con su horario embebido (para "mis turnos"). */
export type TurnoConHorario = Turno & { horario: Horario };

/** Turno con horario y alumno embebidos (para el panel admin). */
export type TurnoCompleto = Turno & { horario: Horario; alumno: Perfil };
