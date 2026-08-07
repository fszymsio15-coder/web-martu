import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { exigirSesion } from "@/lib/sesion";
import { yaPaso } from "@/lib/fechas";
import type { TurnoConHorario } from "@/lib/tipos";
import { TarjetaTurno } from "./tarjeta-turno";
import { Aviso, Titulo } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function PaginaMisTurnos({
  searchParams,
}: {
  searchParams: Promise<{ reservado?: string }>;
}) {
  const perfil = await exigirSesion();
  const { reservado } = await searchParams;
  const supabase = await crearClienteServidor();

  // La RLS ya limita a los turnos propios; el filtro es por claridad.
  const { data, error } = await supabase
    .from("turnos")
    .select("*, horario:horarios(*)")
    .eq("alumno_id", perfil.id)
    .order("fecha_reserva", { ascending: false });

  if (error) {
    return (
      <p className="rounded-sm bg-rose-50 p-4 text-sm text-rose-900 ring-1 ring-rose-200">
        No se pudieron cargar tus turnos: {error.message}
      </p>
    );
  }

  const turnos = data as TurnoConHorario[];

  const proximos = turnos
    .filter(
      (t) =>
        t.estado === "reservado" &&
        !yaPaso(t.horario.fecha, t.horario.hora_inicio),
    )
    .sort((a, b) =>
      `${a.horario.fecha}${a.horario.hora_inicio}`.localeCompare(
        `${b.horario.fecha}${b.horario.hora_inicio}`,
      ),
    );

  const idsProximos = new Set(proximos.map((t) => t.id));
  const historial = turnos
    .filter((t) => !idsProximos.has(t.id))
    .sort((a, b) =>
      `${b.horario.fecha}${b.horario.hora_inicio}`.localeCompare(
        `${a.horario.fecha}${a.horario.hora_inicio}`,
      ),
    );

  return (
    <div className="space-y-8">
      {reservado && <Aviso tipo="ok">¡Listo! Tu turno quedó reservado.</Aviso>}

      <section>
        <div className="mb-3">
          <Titulo>Próximos turnos</Titulo>
        </div>
        {proximos.length === 0 ? (
          <p className="rounded-sm bg-white p-6 text-center text-sm text-tinta-suave ring-1 ring-tinta/10">
            No tenés turnos reservados.{" "}
            <Link
              href="/horarios"
              className="font-bold text-tinta underline decoration-amarillo decoration-2 underline-offset-2"
            >
              Ver horarios disponibles
            </Link>
          </p>
        ) : (
          <ul className="space-y-2">
            {proximos.map((t) => (
              <TarjetaTurno key={t.id} turno={t} proximo />
            ))}
          </ul>
        )}
      </section>

      {historial.length > 0 && (
        <section>
          <h2 className="titulo mb-3 text-2xl text-tinta">Historial</h2>
          <ul className="space-y-2">
            {historial.map((t) => (
              <TarjetaTurno key={t.id} turno={t} proximo={false} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
