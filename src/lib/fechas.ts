/**
 * Todo el manejo de fechas de la app.
 *
 * En la base, un horario se guarda como fecha (date) + hora (time), o sea
 * "hora de pared": las 15:00 del martes son las 15:00 sin importar dónde esté
 * parado el navegador. Estas funciones convierten esa hora de pared a un
 * instante real usando la zona de ZONA.
 *
 * OJO: estas comprobaciones son solo para decidir qué mostrar en pantalla.
 * La verdad la tiene Postgres — las funciones reservar_turno y cancelar_turno
 * revalidan todo del lado del servidor.
 */

/** Debe coincidir con `public.tz_local()` en supabase/01_esquema.sql */
export const ZONA = "America/Argentina/Buenos_Aires";

const FMT_ORDENABLE = new Intl.DateTimeFormat("sv-SE", {
  timeZone: ZONA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** Cuánto se adelanta la zona respecto de UTC en un instante dado, en ms. */
function desfasajeMs(instante: Date): number {
  const comoPared = new Date(
    FMT_ORDENABLE.format(instante).replace(" ", "T") + "Z",
  );
  return comoPared.getTime() - instante.getTime();
}

/** ("2026-08-12", "15:00:00") -> el Date real de ese momento en Buenos Aires. */
export function aInstante(fecha: string, hora: string): Date {
  const comoSiFueraUtc = new Date(`${fecha}T${hora.slice(0, 8)}Z`);
  // Dos pasadas para caer bien parado si la zona tuviera horario de verano.
  let ms = comoSiFueraUtc.getTime() - desfasajeMs(comoSiFueraUtc);
  ms = comoSiFueraUtc.getTime() - desfasajeMs(new Date(ms));
  return new Date(ms);
}

/** "YYYY-MM-DD" de hoy en la zona de la app (no la del navegador). */
export function hoyLocal(): string {
  return FMT_ORDENABLE.format(new Date()).slice(0, 10);
}

export function yaPaso(fecha: string, hora: string): boolean {
  return aInstante(fecha, hora).getTime() <= Date.now();
}

/** ¿Falta más de 24hs? Es la regla de cancelación del alumno. */
export function alumnoPuedeCancelar(fecha: string, hora: string): boolean {
  return aInstante(fecha, hora).getTime() - Date.now() > 24 * 60 * 60 * 1000;
}

const FMT_DIA = new Intl.DateTimeFormat("es-AR", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** "2026-08-12" -> "martes 12 de agosto" */
export function formatearFecha(fecha: string): string {
  return FMT_DIA.format(new Date(`${fecha}T12:00:00Z`));
}

/** "15:00:00" -> "15:00" */
export function formatearHora(hora: string): string {
  return hora.slice(0, 5);
}

export function formatearRango(inicio: string, fin: string): string {
  return `${formatearHora(inicio)} a ${formatearHora(fin)}`;
}

const FMT_PRECIO = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export function formatearPrecio(precio: string | number): string {
  return FMT_PRECIO.format(Number(precio));
}

/** Suma minutos a "HH:MM" y devuelve "HH:MM". Usado para autocompletar hora_fin. */
export function sumarMinutos(hora: string, minutos: number): string {
  const [h, m] = hora.split(":").map(Number);
  const total = (h * 60 + m + minutos) % (24 * 60);
  const hh = String(Math.floor(total / 60)).padStart(2, "0");
  const mm = String(total % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}
