import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { exigirAdmin } from "@/lib/sesion";
import type { EstadoTurno, TurnoCompleto } from "@/lib/tipos";
import { Titulo } from "@/components/ui";
import { FilaTurnoAdmin } from "./fila-turno-admin";

export const dynamic = "force-dynamic";

const FILTROS: { valor: EstadoTurno | "todos"; texto: string }[] = [
  { valor: "reservado", texto: "Reservados" },
  { valor: "completado", texto: "Completados" },
  { valor: "cancelado", texto: "Cancelados" },
  { valor: "todos", texto: "Todos" },
];

export default async function PaginaAdminTurnos({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  await exigirAdmin();
  const { estado } = await searchParams;
  const filtro = FILTROS.some((f) => f.valor === estado)
    ? (estado as EstadoTurno | "todos")
    : "reservado";

  const supabase = await crearClienteServidor();
  let consulta = supabase
    .from("turnos")
    .select("*, horario:horarios(*), alumno:profiles(*)");

  if (filtro !== "todos") consulta = consulta.eq("estado", filtro);

  const { data, error } = await consulta.order("fecha_reserva", {
    ascending: false,
  });

  if (error) {
    return (
      <p className="rounded-sm bg-rose-50 p-4 text-sm text-rose-900 ring-1 ring-rose-200">
        No se pudieron cargar los turnos: {error.message}
      </p>
    );
  }

  // Los ordenamos por fecha de la clase, no por cuándo se hizo la reserva.
  const turnos = (data as TurnoCompleto[]).sort((a, b) =>
    `${b.horario.fecha}${b.horario.hora_inicio}`.localeCompare(
      `${a.horario.fecha}${a.horario.hora_inicio}`,
    ),
  );

  return (
    <div className="space-y-4">
      <Titulo>Turnos reservados</Titulo>

      <nav className="flex gap-1 overflow-x-auto pb-1">
        {FILTROS.map((f) => (
          <Link
            key={f.valor}
            href={`/admin/turnos?estado=${f.valor}`}
            aria-current={filtro === f.valor ? "page" : undefined}
            className={`epigrafe shrink-0 rounded-sm px-3 py-1.5 transition ${
              filtro === f.valor
                ? "bg-tinta text-crema"
                : "bg-white text-tinta-suave ring-1 ring-tinta/10 hover:bg-amarillo/20"
            }`}
          >
            {f.texto}
          </Link>
        ))}
      </nav>

      {turnos.length === 0 ? (
        <p className="rounded-sm bg-white p-6 text-center text-sm text-tinta-suave ring-1 ring-tinta/10">
          No hay turnos en esta categoría.
        </p>
      ) : (
        <ul className="space-y-2">
          {turnos.map((t) => (
            <FilaTurnoAdmin key={t.id} turno={t} />
          ))}
        </ul>
      )}
    </div>
  );
}
