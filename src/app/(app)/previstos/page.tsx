import type { Metadata } from "next";

import AtlasPlannedPage from "@/components/atlas/AtlasPlannedPage";

export const metadata: Metadata = {
  title: "Lugares previstos",
  description: "Los países, ciudades y lugares que quieres visitar.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function PrevistosPage() {
  return <AtlasPlannedPage />;
}
