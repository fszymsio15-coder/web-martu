import { MARCA, TELEFONO_LINK } from "@/lib/marca";

/**
 * Réplica de la composición del cartel: cuña amarilla en diagonal arriba a la
 * derecha, título en condensada, materias en mayúscula, y abajo el degradé
 * amarillo con el recuadro negro del teléfono.
 */
export default function LayoutAuth({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      {/* Cuña diagonal amarilla, arriba a la derecha */}
      <div
        aria-hidden
        className="cuna-diagonal pointer-events-none absolute -top-px right-0 h-52 w-2/3 bg-amarillo sm:h-64"
      />

      <main className="relative z-10 flex flex-1 flex-col justify-center px-5 py-10">
        <div className="mx-auto w-full max-w-sm">
          <header className="mb-8">
            <h1 className="titulo text-5xl text-tinta sm:text-6xl">
              Clases
              <br />
              particulares
            </h1>
            <p className="epigrafe mt-4 text-tinta-suave">{MARCA.materias}</p>
            <p className="mt-2 text-sm text-tinta-suave">{MARCA.descripcion}</p>
          </header>

          {children}
        </div>
      </main>

      {/* Pie: el degradé al amarillo del cartel */}
      <footer className="relative z-10 bg-gradient-to-b from-transparent to-amarillo px-5 pb-8 pt-16 text-center">
        <p className="epigrafe text-tinta">{MARCA.profesora}</p>
        <a
          href={`tel:${TELEFONO_LINK}`}
          className="epigrafe mt-3 inline-block rounded-sm bg-tinta px-4 py-2 text-crema transition hover:bg-tinta-suave"
        >
          {MARCA.telefono}
        </a>
      </footer>
    </div>
  );
}
