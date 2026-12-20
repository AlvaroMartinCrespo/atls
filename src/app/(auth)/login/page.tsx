import type { Metadata } from "next";
import { Sparkles } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";
import { createPageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "Iniciar sesión",
  description: `Accede a tu cuenta de ${siteConfig.name} o prueba el acceso demo sin credenciales para entrar al dashboard.`,
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-[-18%] left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute right-[-12%] bottom-[-22%] h-[22rem] w-[22rem] rounded-full bg-chart-2/10 blur-[110px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(1_0_0/0.035)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0/0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_72%)]" />
      </div>

      <div className="w-full max-w-sm">
        <div className="mb-7 flex flex-col items-center gap-3 text-center">
          <div className="flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 shadow-lg backdrop-blur">
            <Sparkles className="size-5 text-primary" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold tracking-[0.25em] text-muted-foreground uppercase">
            {siteConfig.name}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="mb-6 space-y-1.5 text-center">
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              Inicia sesión
            </h1>
            <p className="text-sm text-muted-foreground">
              Accede a tu cuenta para continuar.
            </p>
          </div>

          <LoginForm />
        </div>
      </div>
    </main>
  );
}
