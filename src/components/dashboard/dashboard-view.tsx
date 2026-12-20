"use client";

import { LogOut } from "lucide-react";

import GradientText from "@/components/react-bits/GradientText";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

export function DashboardView() {
  const { user, signOut } = useAuth();
  const name = user?.displayName?.trim() || user?.email || "Usuario";

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-[-30%] left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-primary/15 blur-[130px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(1_0_0/0.03)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0/0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_70%)]" />
      </div>

      <header className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8">
        <span className="text-sm font-semibold tracking-[0.25em] text-muted-foreground uppercase">
          Orion
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void signOut()}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <LogOut aria-hidden="true" />
          <span className="hidden sm:inline">Cerrar sesión</span>
          <span className="sr-only sm:hidden">Cerrar sesión</span>
        </Button>
      </header>

      <section className="relative z-10 flex flex-1 items-center justify-center px-5 pb-16 text-center sm:px-8">
        <h1 className="max-w-4xl font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          Welcome,{" "}
          <GradientText
            colors={["#93c5fd", "#818cf8", "#c084fc"]}
            animationSpeed={6}
            className="break-words"
          >
            {name}
          </GradientText>
        </h1>
      </section>
    </main>
  );
}
