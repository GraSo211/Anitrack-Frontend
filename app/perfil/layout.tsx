import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mi perfil",
  description: "Mirá tus estadísticas de anime, los géneros que más ves y el resumen de tu actividad en Anitrack.",
  robots: { index: false, follow: false },
};

export default function PerfilLayout({ children }: { children: React.ReactNode }) {
  return children;
}
