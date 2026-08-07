import { crearClienteServidor } from "@/lib/supabase/servidor";
import { exigirAdmin } from "@/lib/sesion";
import type { Configuracion } from "@/lib/tipos";
import { Titulo } from "@/components/ui";
import { FormularioConfiguracion } from "./formulario";

export const dynamic = "force-dynamic";

export default async function PaginaConfiguracion() {
  await exigirAdmin();
  const supabase = await crearClienteServidor();

  const { data, error } = await supabase
    .from("configuracion")
    .select("*")
    .single();

  if (error || !data) {
    return (
      <p className="rounded-sm bg-rose-50 p-4 text-sm text-rose-900 ring-1 ring-rose-200">
        No se pudo cargar la configuración: {error?.message}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <Titulo>Configuración</Titulo>
      <FormularioConfiguracion config={data as Configuracion} />
    </div>
  );
}
