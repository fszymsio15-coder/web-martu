"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { iniciarSesion, type EstadoForm } from "../acciones";
import { Aviso, Boton, Campo, Tarjeta } from "@/components/ui";

const INICIAL: EstadoForm = { error: null };

function Formulario() {
  const [estado, accion] = useActionState(iniciarSesion, INICIAL);
  const volverA = useSearchParams().get("volver_a") ?? "/";

  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="volver_a" value={volverA} />

      <Campo
        etiqueta="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />
      <Campo
        etiqueta="Contraseña"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />

      {estado.error && <Aviso>{estado.error}</Aviso>}

      <Boton type="submit" cargando="Entrando…" className="w-full">
        Entrar
      </Boton>

      <p className="pt-1 text-center text-sm text-tinta-suave">
        ¿No tenés cuenta?{" "}
        <Link
          href="/registro"
          className="font-bold text-tinta underline decoration-amarillo decoration-2 underline-offset-2"
        >
          Registrate
        </Link>
      </p>
    </form>
  );
}

export default function PaginaLogin() {
  return (
    <Tarjeta className="p-6">
      <Suspense fallback={null}>
        <Formulario />
      </Suspense>
    </Tarjeta>
  );
}
