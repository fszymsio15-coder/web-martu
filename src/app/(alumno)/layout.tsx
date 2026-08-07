import { Navegacion } from "@/components/navegacion";
import { exigirSesion } from "@/lib/sesion";
import { MARCA } from "@/lib/marca";

const ENLACES = [
  { href: "/horarios", texto: "Horarios disponibles" },
  { href: "/mis-turnos", texto: "Mis turnos" },
];

export default async function LayoutAlumno({
  children,
}: {
  children: React.ReactNode;
}) {
  const perfil = await exigirSesion();

  return (
    <div className="flex min-h-dvh flex-col">
      <Navegacion
        enlaces={
          perfil.rol === "admin"
            ? [...ENLACES, { href: "/admin", texto: "← Panel admin" }]
            : ENLACES
        }
        nombre={perfil.nombre}
      />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        {children}
      </main>
      <footer className="bg-gradient-to-b from-transparent to-amarillo px-4 pb-7 pt-14 text-center">
        <p className="epigrafe text-tinta">{MARCA.profesora}</p>
        <p className="mt-1.5 text-xs text-tinta-suave">{MARCA.materias}</p>
      </footer>
    </div>
  );
}
