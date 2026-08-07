"use client";

import { useFormStatus } from "react-dom";
import type { ComponentProps, ReactNode } from "react";

const VARIANTES = {
  // El recuadro negro del teléfono en el cartel.
  primario: "bg-tinta text-crema hover:bg-tinta-suave focus-visible:outline-tinta",
  secundario:
    "bg-transparent text-tinta ring-1 ring-inset ring-tinta/25 hover:bg-tinta/5 focus-visible:outline-tinta",
  peligro:
    "bg-transparent text-rose-800 ring-1 ring-inset ring-rose-300 hover:bg-rose-50 focus-visible:outline-rose-700",
} as const;

type BotonProps = ComponentProps<"button"> & {
  variante?: keyof typeof VARIANTES;
  /** Texto a mostrar mientras se envía el formulario que lo contiene. */
  cargando?: string;
};

/**
 * Botón que se deshabilita solo mientras la Server Action del form corre.
 * Eso corta de raíz el doble click sobre "Reservar".
 */
export function Boton({
  variante = "primario",
  cargando,
  children,
  className = "",
  disabled,
  ...props
}: BotonProps) {
  const { pending } = useFormStatus();
  const bloqueado = pending || disabled;

  return (
    <button
      {...props}
      disabled={bloqueado}
      // min-h-11 = 44px: el área táctil cómoda en celular, que es de donde
      // entra casi todo el mundo.
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-45 ${VARIANTES[variante]} ${className}`}
    >
      {pending && cargando ? cargando : children}
    </button>
  );
}

export function Campo({
  etiqueta,
  ayuda,
  ...props
}: ComponentProps<"input"> & { etiqueta: string; ayuda?: string }) {
  return (
    <label className="block">
      <span className="epigrafe mb-1.5 block text-tinta-suave">{etiqueta}</span>
      <input
        {...props}
        className="block w-full rounded-sm border-0 bg-white px-3 py-2.5 text-tinta ring-1 ring-inset ring-tinta/20 placeholder:text-tinta-tenue focus:ring-2 focus:ring-inset focus:ring-tinta"
      />
      {ayuda && (
        <span className="mt-1.5 block text-xs leading-snug text-tinta-tenue">
          {ayuda}
        </span>
      )}
    </label>
  );
}

export function Aviso({
  tipo = "error",
  children,
}: {
  tipo?: "error" | "ok" | "info";
  children: ReactNode;
}) {
  const estilos = {
    error: "bg-rose-50 text-rose-900 ring-rose-200",
    ok: "bg-amarillo/25 text-tinta ring-amarillo",
    info: "bg-crema-oscuro text-tinta-suave ring-tinta/10",
  }[tipo];

  return (
    <p
      role={tipo === "error" ? "alert" : "status"}
      className={`rounded-sm px-3 py-2.5 text-sm ring-1 ring-inset ${estilos}`}
    >
      {children}
    </p>
  );
}

const INSIGNIAS = {
  disponible: "bg-amarillo text-tinta",
  reservado: "bg-tinta text-crema",
  // tinta-suave y no tinta-tenue: sobre crema-oscuro el tenue queda en 4.1:1.
  bloqueado: "bg-crema-oscuro text-tinta-suave",
  completado: "bg-tinta/10 text-tinta",
  cancelado: "bg-rose-100 text-rose-900",
} as const;

export function Insignia({ estado }: { estado: keyof typeof INSIGNIAS }) {
  return (
    <span
      className={`epigrafe inline-flex shrink-0 items-center rounded-sm px-2 py-1 text-[0.625rem] ${INSIGNIAS[estado]}`}
    >
      {estado}
    </span>
  );
}

/** La caja blanca sobre fondo crema que se repite en toda la app. */
export function Tarjeta({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-sm bg-white p-4 ring-1 ring-tinta/10 ${className}`}>
      {children}
    </div>
  );
}

/** Título de página, en la condensada del cartel. */
export function Titulo({ children }: { children: ReactNode }) {
  return <h1 className="titulo text-3xl text-tinta">{children}</h1>;
}

/** El precio, resaltado como con marcador amarillo. */
export function Precio({ children }: { children: ReactNode }) {
  return <span className="resaltado font-bold">{children}</span>;
}
