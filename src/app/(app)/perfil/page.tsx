import type { Metadata } from "next";

import AtlasProfilePage from "@/components/atlas/AtlasProfilePage";

export const metadata: Metadata = {
  title: "Perfil",
  description: "Resumen de tu atlas y copia de seguridad de tus lugares.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function PerfilPage() {
  return <AtlasProfilePage />;
}
