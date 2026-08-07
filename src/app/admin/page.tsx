import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { exigirAdmin } from "@/lib/sesion";
import { formatearFecha, hoyLocal } from "@/lib/fechas";
import type { Configuracion, Horario, Perfil, Turno } from "@/lib/tipos";
import { Titulo } from "@/components/ui";
import { NuevoHorario } from "./nuevo-horario";
import { FilaHorario } from "./fila-horario";

export const dynamic = "force-dynamic";

export default async function PaginaAdminHorarios({
  searchParams,
}: {
  searchParams: Promise<{ pasados?: string }>;
}) {
  await exigirAdmin();
  const { pasados } = await searchParams;
  const verPasados = pasados === "1";
  const supabase = await crearClienteServidor();
  const hoy = hoyLocal();

  const consultaHorarios = supabase.from("horarios").select("*");
  const [{ data: horariosData, error }, { data: config }, { data: turnosData }] =
    await Promise.all([
      verPasados
        ? consultaHorarios
            .lt("fecha", hoy)
            .order("fecha", { ascending: false })
            .order("hora_inicio", { ascending: false })
        : consultaHorarios.gte("fecha", hoy).order("fecha").order("hora_inicio"),
      supabase.from("configuracion").select("*").single(),
      supabase
        .from("turnos")
        .select("horario_id, alumno:profiles(nombre)")
        .eq("estado", "reservado"),
    ]);

  if (error) {
    return (
      <p className="rounded-sm bg-rose-50 p-4 text-sm text-rose-900 ring-1 ring-rose-200">
        No se pudieron cargar los horarios: {error.message}
      </p>
    );
  }

  const horarios = (horariosData ?? []) as Horario[];
  const cfg = config as Configuracion | null;

  // Sin tipos generados de la base, supabase-js no sabe si `alumno` es objeto
  // o lista. En runtime es un objeto (turnos.alumno_id es many-to-one).
  type FilaTurno = Pick<Turno, "horario_id"> & {
    alumno: Pick<Perfil, "nombre"> | Pick<Perfil, "nombre">[] | null;
  };

  const alumnoPorHorario = new Map<string, string>();
  for (const t of (turnosData ?? []) as unknown as FilaTurno[]) {
    const alumno = Array.isArray(t.alumno) ? t.alumno[0] : t.alumno;
    if (alumno) alumnoPorHorario.set(t.horario_id, alumno.nombre);
  }

  const porDia = new Map<string, Horario[]>();
  for (const h of horarios) {
    const lista = porDia.get(h.fecha) ?? [];
    lista.push(h);
    porDia.set(h.fecha, lista);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Titulo>{verPasados ? "Horarios pasados" : "Agenda"}</Titulo>
        <Link
          href={verPasados ? "/admin" : "/admin?pasados=1"}
          className="epigrafe shrink-0 text-tinta underline decoration-amarillo decoration-2 underline-offset-4"
        >
          {verPasados ? "Ver próximos" : "Ver pasados"}
        </Link>
      </div>

      {!verPasados && (
        <NuevoHorario
          precioDefault={cfg?.precio_default ?? "0"}
          duracionDefault={cfg?.duracion_default_min ?? 60}
        />
      )}

      {porDia.size === 0 ? (
        <p className="rounded-sm bg-white p-6 text-center text-sm text-tinta-suave ring-1 ring-tinta/10">
          {verPasados
            ? "No hay horarios pasados."
            : "Todavía no publicaste ningún horario."}
        </p>
      ) : (
        [...porDia].map(([fecha, delDia]) => (
          <section key={fecha}>
            <h2 className="epigrafe mb-2 border-b-2 border-amarillo pb-1.5 text-tinta-suave">
              {formatearFecha(fecha)}
            </h2>
            <ul className="space-y-2">
              {delDia.map((h) => (
                <FilaHorario
                  key={h.id}
                  horario={h}
                  alumno={alumnoPorHorario.get(h.id)}
                />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
