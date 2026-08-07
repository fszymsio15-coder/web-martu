import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { Perfil } from "@/lib/tipos";

/** Perfil del usuario logueado, o null si no hay sesión. */
export async function perfilActual(): Promise<Perfil | null> {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (data as Perfil) ?? null;
}

/** Igual que perfilActual pero manda al login si no hay sesión. */
export async function exigirSesion(): Promise<Perfil> {
  const perfil = await perfilActual();
  if (!perfil) redirect("/login");
  return perfil;
}

/** Exige sesión Y rol admin. */
export async function exigirAdmin(): Promise<Perfil> {
  const perfil = await exigirSesion();
  if (perfil.rol !== "admin") redirect("/horarios");
  return perfil;
}
