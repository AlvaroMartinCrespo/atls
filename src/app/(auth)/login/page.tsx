import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";
import { createPageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "Iniciar sesión",
  description: `Accede a ${siteConfig.name} para marcar los países, ciudades y lugares que has visitado y ver sus fotos.`,
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <main
      id="contenido"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-tinta px-4 py-10 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-6"
    >
      {/* Retícula de lámina cartográfica de fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(58,51,43,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(58,51,43,0.55) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <div className="relative z-10 w-full max-w-sm">
        <header className="mb-8">
          <p className="font-mono text-[11px] tracking-[0.22em] text-arena uppercase">
            Atlas personal · 01
          </p>
          <h1 className="mt-2 font-display text-4xl leading-none font-semibold text-papel sm:text-5xl">
            {siteConfig.name}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-arena">
            Marca los países, ciudades y lugares donde has estado. Cada uno
            guarda su sitio en tu mapa y sus fotos.
          </p>
        </header>

        <section aria-label="Acceso" className="border border-linea bg-tinta-2 p-5 sm:p-6">
          <LoginForm />
        </section>

        <p className="mt-5 font-mono text-[11px] leading-relaxed tracking-[0.08em] text-arena uppercase">
          Datos privados por cuenta · Firestore
        </p>
      </div>
    </main>
  );
}
