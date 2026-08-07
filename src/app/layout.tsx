import type { Metadata, Viewport } from "next";
import { Anton, Lato } from "next/font/google";
import { MARCA } from "@/lib/marca";
import "./globals.css";

// Anton: la condensada pesada de "CLASES PARTICULARES" en el cartel.
const fuenteTitulo = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--fuente-titulo",
  display: "swap",
});

// Lato: la humanista del cuerpo de texto del cartel.
const fuenteCuerpo = Lato({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
  variable: "--fuente-cuerpo",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${MARCA.titulo} — ${MARCA.profesora}`,
  description: `${MARCA.materias}. ${MARCA.descripcion} Reservá tu turno online.`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f3f2f0",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={`${fuenteTitulo.variable} ${fuenteCuerpo.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
