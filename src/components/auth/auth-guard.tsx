"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { AuthLoading } from "@/components/auth/auth-loading";
import { useAuth } from "@/hooks/use-auth";

type AuthGuardProps = Readonly<{
  children: ReactNode;
}>;

/**
 * Protege las rutas privadas: mientras carga muestra un spinner y, si no hay
 * sesión, redirige al login.
 */
export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return <AuthLoading label="Comprobando sesión…" />;
  }

  return <>{children}</>;
}
