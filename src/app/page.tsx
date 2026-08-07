import { redirect } from "next/navigation";
import { exigirSesion } from "@/lib/sesion";

/** La raíz solo despacha a cada quien a su casa. */
export default async function Inicio() {
  const perfil = await exigirSesion();
  redirect(perfil.rol === "admin" ? "/admin" : "/horarios");
}
