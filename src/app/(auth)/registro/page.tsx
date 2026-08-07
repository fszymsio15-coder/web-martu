"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registrarse, type EstadoForm } from "../acciones";
import { Aviso, Boton, Campo, Tarjeta } from "@/components/ui";

const INICIAL: EstadoForm = { error: null };

export default function PaginaRegistro() {
  const [estado, accion] = useActionState(registrarse, INICIAL);

  return (
    <Tarjeta className="p-6">
      <form action={accion} className="space-y-4">
        <Campo
          etiqueta="Nombre y apellido"
          name="nombre"
          autoComplete="name"
          required
        />
        <Campo
          etiqueta="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <Campo
          etiqueta="Teléfono"
          name="telefono"
          type="tel"
          autoComplete="tel"
          ayuda="Opcional. Sirve para que la profe te contacte."
        />
        <Campo
          etiqueta="Contraseña"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          ayuda="Mínimo 8 caracteres."
        />

        {estado.error && <Aviso>{estado.error}</Aviso>}
        {estado.ok && <Aviso tipo="ok">{estado.ok}</Aviso>}

        <Boton type="submit" cargando="Creando cuenta…" className="w-full">
          Crear cuenta
        </Boton>

        <p className="pt-1 text-center text-sm text-tinta-suave">
          ¿Ya tenés cuenta?{" "}
          <Link
            href="/login"
            className="font-bold text-tinta underline decoration-amarillo decoration-2 underline-offset-2"
          >
            Iniciá sesión
          </Link>
        </p>
      </form>
    </Tarjeta>
  );
}
