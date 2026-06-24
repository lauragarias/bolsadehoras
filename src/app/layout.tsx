import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal de clientes · Laura G.Arias",
  description: "Tu espacio: bolsa de horas, tareas y accesos. Sin líos.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
