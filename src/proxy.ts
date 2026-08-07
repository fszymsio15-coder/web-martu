import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { credenciales } from "@/lib/supabase/config";

/** Rutas que se pueden ver sin estar logueado. */
const RUTAS_PUBLICAS = ["/login", "/registro"];

/**
 * En Next 16 esto se llama "proxy" (antes era "middleware").
 *
 * Hace dos cosas en cada request:
 *  1. Refresca el token de Supabase y reescribe las cookies, para que la
 *     sesión no se caiga sola. Sin esto, los Server Components ven al usuario
 *     como deslogueado apenas expira el access token.
 *  2. Manda al login a quien no esté autenticado.
 *
 * El chequeo de rol admin NO se hace acá (requeriría una consulta a la base en
 * cada request); vive en src/app/admin/layout.tsx.
 */
export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });
  const { url, clave } = credenciales();

  const supabase = createServerClient(url, clave, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesAEscribir) {
        for (const { name, value } of cookiesAEscribir) {
          request.cookies.set(name, value);
        }
        respuesta = NextResponse.next({ request });
        for (const { name, value, options } of cookiesAEscribir) {
          respuesta.cookies.set(name, value, options);
        }
      },
    },
  });

  // getUser() y no getSession(): valida el token contra Supabase en lugar de
  // confiar en lo que venga en la cookie.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const ruta = request.nextUrl.pathname;
  const esPublica = RUTAS_PUBLICAS.some((p) => ruta.startsWith(p));

  if (!user && !esPublica) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("volver_a", ruta);
    return NextResponse.redirect(url);
  }

  if (user && esPublica) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return respuesta;
}

export const config = {
  matcher: [
    /*
     * Todo menos archivos estáticos e imágenes.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
