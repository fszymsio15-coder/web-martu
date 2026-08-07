/**
 * Datos de marca, tomados del cartel.
 * Es el único lugar donde están: cambialos acá y se actualizan en toda la app.
 */
export const MARCA = {
  titulo: "Clases particulares",
  profesora: "Prof. Martu Szymsiowicz",
  materias: "Contabilidad · Economía · Business · Business Management",
  descripcion: "Secundaria y facultad, todas las edades.",
  telefono: "11-4144-2208",
} as const;

/** El teléfono en formato apto para un link tel: o wa.me */
export const TELEFONO_LINK = MARCA.telefono.replace(/\D/g, "");
