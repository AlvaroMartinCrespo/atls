import type { Metadata } from "next";

import AtlasListPage from "@/components/atlas/AtlasListPage";

export const metadata: Metadata = {
  title: "Lista de lugares",
  description: "Tus países, ciudades y lugares visitados.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function ListaPage() {
  return <AtlasListPage />;
}
