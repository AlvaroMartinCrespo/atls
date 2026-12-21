"use client";

import type { ReactNode } from "react";
import { LogOut, RotateCw } from "lucide-react";

import { AuthLoading } from "@/components/auth/auth-loading";
import { NameSetup } from "@/components/auth/name-setup";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";

type ProfileGateProps = Readonly<{
  children: ReactNode;
}>;

/**
 * Tras iniciar sesión con Google, pide un nombre visible la primera vez y
 * bloquea el acceso al atlas hasta tenerlo guardado en `users/{uid}`.
 */
export function ProfileGate({ children }: ProfileGateProps) {
  const { signOut } = useAuth();
  const { profile, loading, error } = useProfile();

  if (loading) {
    return <AuthLoading label="Cargando tu perfil…" />;
  }

  // Si Firestore falla antes de tener perfil, evitamos un bucle de carga.
  if (error && !profile) {
    return (
      <main className="flex min-h-dvh w-full items-center justify-center bg-tinta px-4 py-8">
        <section className="w-full max-w-md border border-linea bg-tinta-2 p-5 sm:p-6">
          <p className="font-mono text-[11px] tracking-[0.18em] text-arena uppercase">
            Perfil no disponible
          </p>
          <h1 className="mt-2 font-display text-2xl leading-tight font-semibold text-papel">
            No se pudo cargar tu perfil
          </h1>
          <p role="alert" className="mt-3 text-sm leading-relaxed text-arena">
            {error}
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex h-11 items-center justify-center gap-2 bg-kraft px-4 text-sm font-bold text-tinta transition-colors hover:bg-kraft-suave"
            >
              <RotateCw className="size-4" aria-hidden="true" />
              Reintentar
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex h-11 items-center justify-center gap-2 border border-linea px-4 text-sm text-papel transition-colors hover:border-kraft"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Cerrar sesión
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (!profile?.displayName) {
    return <NameSetup />;
  }

  return <>{children}</>;
}
