"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export type EstadoForm = { error: string | null; ok?: string };

/** Solo permitimos volver a rutas internas, nunca a un dominio externo. */
function destinoSeguro(valor: FormDataEntryValue | null): string {
  const s = typeof valor === "string" ? valor : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/";
}

export async function iniciarSesion(
  _previo: EstadoForm,
  datos: FormData,
): Promise<EstadoForm> {
  const email = String(datos.get("email") ?? "").trim();
  const password = String(datos.get("password") ?? "");

  if (!email || !password) {
    return { error: "Completá email y contraseña." };
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Si no se pudo ni llegar a Supabase, no tiene sentido decir "contraseña
    // incorrecta": lo más probable es que falten o estén mal las variables de
    // entorno. Ver README, paso 4.
    if (error.name === "AuthRetryableFetchError" || !error.status) {
      return {
        error:
          "No se pudo conectar con el servidor. Revisá tu conexión o la configuración de Supabase.",
      };
    }
    return { error: "Email o contraseña incorrectos." };
  }

  revalidatePath("/", "layout");
  redirect(destinoSeguro(datos.get("volver_a")));
}

export async function registrarse(
  _previo: EstadoForm,
  datos: FormData,
): Promise<EstadoForm> {
  const nombre = String(datos.get("nombre") ?? "").trim();
  const email = String(datos.get("email") ?? "").trim();
  const telefono = String(datos.get("telefono") ?? "").trim();
  const password = String(datos.get("password") ?? "");

  if (!nombre) return { error: "Poné tu nombre y apellido." };
  if (!email) return { error: "Poné tu email." };
  if (password.length < 8) {
    return { error: "La contraseña tiene que tener al menos 8 caracteres." };
  }

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    // El trigger handle_new_user lee esto para armar el profile.
    options: { data: { nombre, telefono } },
  });

  if (error) {
    if (error.message.toLowerCase().includes("already registered")) {
      return { error: "Ya existe una cuenta con ese email. Iniciá sesión." };
    }
    return { error: error.message };
  }

  // Si en Supabase está activada la confirmación por email, todavía no hay sesión.
  if (!data.session) {
    return {
      error: null,
      ok: "Te mandamos un mail para confirmar la cuenta. Confirmalo y después iniciá sesión.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/horarios");
}

export async function cerrarSesion() {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
