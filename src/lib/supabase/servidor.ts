import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { credenciales } from "./config";

/**
 * Cliente de Supabase para Server Components y Server Actions.
 * En Next 16 `cookies()` es async, por eso esta función también lo es.
 */
export async function crearClienteServidor() {
  const almacen = await cookies();
  const { url, clave } = credenciales();

  return createServerClient(url, clave, {
    cookies: {
      getAll() {
        return almacen.getAll();
      },
      setAll(cookiesAEscribir) {
        try {
          for (const { name, value, options } of cookiesAEscribir) {
            almacen.set(name, value, options);
          }
        } catch {
          // Los Server Components no pueden escribir cookies. Se ignora:
          // el proxy (src/proxy.ts) ya refrescó la sesión antes de llegar acá.
        }
      },
    },
  });
}
