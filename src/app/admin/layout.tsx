import { Navegacion } from "@/components/navegacion";
import { exigirAdmin } from "@/lib/sesion";

const ENLACES = [
  { href: "/admin", texto: "Horarios" },
  { href: "/admin/turnos", texto: "Turnos reservados" },
  { href: "/admin/configuracion", texto: "Configuración" },
  { href: "/horarios", texto: "Ver como alumno" },
];

export default async function LayoutAdmin({
  children,
}: {
  children: React.ReactNode;
}) {
  // Acá vive el control de rol. El proxy solo verifica que haya sesión.
  const perfil = await exigirAdmin();

  return (
    <div className="min-h-dvh">
      <Navegacion
        enlaces={ENLACES}
        nombre={perfil.nombre}
        etiquetaRol="Administradora"
      />
      <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
    </div>
  );
}
