import { crearClienteServidor } from "@/lib/supabase/servidor";
import { exigirSesion } from "@/lib/sesion";
import { formatearFecha, hoyLocal, yaPaso } from "@/lib/fechas";
import type { Horario } from "@/lib/tipos";
import { Titulo } from "@/components/ui";
import { TarjetaHorario } from "./tarjeta-horario";

export const dynamic = "force-dynamic";

export default async function PaginaHorarios() {
  await exigirSesion();
  const supabase = await crearClienteServidor();

  const { data, error } = await supabase
    .from("horarios")
    .select("*")
    .eq("estado", "disponible")
    .gte("fecha", hoyLocal())
    .order("fecha")
    .order("hora_inicio");

  if (error) {
    return (
      <p className="rounded-sm bg-rose-50 p-4 text-sm text-rose-900 ring-1 ring-rose-200">
        No se pudieron cargar los horarios: {error.message}
      </p>
    );
  }

  // El filtro `gte fecha` deja pasar los turnos de hoy que ya empezaron.
  const horarios = (data as Horario[]).filter(
    (h) => !yaPaso(h.fecha, h.hora_inicio),
  );

  const porDia = new Map<string, Horario[]>();
  for (const h of horarios) {
    const lista = porDia.get(h.fecha) ?? [];
    lista.push(h);
    porDia.set(h.fecha, lista);
  }

  return (
    <div className="space-y-7">
      <Titulo>Horarios disponibles</Titulo>

      {porDia.size === 0 ? (
        <p className="rounded-sm bg-white p-6 text-center text-sm text-tinta-suave ring-1 ring-tinta/10">
          Por ahora no hay horarios publicados. Volvé a mirar más adelante.
        </p>
      ) : (
        [...porDia].map(([fecha, delDia]) => (
          <section key={fecha}>
            <h2 className="epigrafe mb-2 border-b-2 border-amarillo pb-1.5 text-tinta-suave">
              {formatearFecha(fecha)}
            </h2>
            <ul className="space-y-2">
              {delDia.map((h) => (
                <TarjetaHorario key={h.id} horario={h} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
