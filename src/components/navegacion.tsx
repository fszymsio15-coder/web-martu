"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cerrarSesion } from "@/app/(auth)/acciones";
import { Boton } from "./ui";

export type Enlace = { href: string; texto: string };

export function Navegacion({
  enlaces,
  nombre,
  etiquetaRol,
}: {
  enlaces: Enlace[];
  nombre: string;
  etiquetaRol?: string;
}) {
  const ruta = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b-2 border-amarillo bg-crema/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="titulo truncate text-lg text-tinta">{nombre}</p>
          {etiquetaRol && (
            <p className="epigrafe text-[0.625rem] text-tinta-tenue">
              {etiquetaRol}
            </p>
          )}
        </div>
        <form action={cerrarSesion}>
          <Boton variante="secundario" type="submit" className="px-3 py-1.5">
            Salir
          </Boton>
        </form>
      </div>

      <nav className="mx-auto flex max-w-3xl gap-1 overflow-x-auto px-3 pb-2">
        {enlaces.map((e) => {
          const activo = ruta === e.href;
          return (
            <Link
              key={e.href}
              href={e.href}
              aria-current={activo ? "page" : undefined}
              className={`epigrafe flex shrink-0 items-center rounded-sm px-3 py-2.5 transition ${
                activo
                  ? "bg-tinta text-crema"
                  : "text-tinta-suave hover:bg-tinta/5"
              }`}
            >
              {e.texto}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
