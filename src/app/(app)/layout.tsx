import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { ProfileGate } from "@/components/auth/profile-gate";

export const metadata: Metadata = {
  title: "Mi atlas",
  description:
    "Tu mapa personal de países, ciudades y lugares visitados. Privado y sincronizado con tu cuenta.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

type AppLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <AuthGuard>
      <ProfileGate>{children}</ProfileGate>
    </AuthGuard>
  );
}
