import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Database,
  LayoutDashboard,
  LockKeyhole,
  Search,
  Sparkles,
} from "lucide-react";

import { GitHubIcon } from "@/components/icons/github-icon";
import { Container } from "@/components/layout/Container";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { buildWebPageJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = createPageMetadata({
  title: siteConfig.title,
  description: siteConfig.description,
  path: "/",
  absoluteTitle: true,
  keywords: siteConfig.keywords,
  type: "website",
});

const features = [
  {
    icon: Search,
    title: "SEO técnico completo",
    description:
      "Metadata única por página, Open Graph, Twitter Cards, JSON-LD, sitemap, robots, manifest, RSS y llms.txt.",
  },
  {
    icon: LockKeyhole,
    title: "Firebase Auth",
    description:
      "Login con email y contraseña, sesión persistente, rutas protegidas y acceso demo sin credenciales.",
  },
  {
    icon: Database,
    title: "Firestore preparado",
    description:
      "Cliente web, SDK Admin opcional, capa de datos tipada y reglas de seguridad listas para empezar.",
  },
  {
    icon: LayoutDashboard,
    title: "UI escalable",
    description:
      "Next.js 16, React 19, TypeScript, Tailwind CSS v4, shadcn/ui y Mantine en modo oscuro.",
  },
] as const;

export default function HomePage() {
  const webPageJsonLd = buildWebPageJsonLd({
    path: "/",
    name: siteConfig.title,
    description: siteConfig.description,
  });

  return (
    <>
      <JsonLd id="json-ld-home" data={webPageJsonLd} />

      <main id="contenido" className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute top-[-22%] left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-primary/15 blur-[130px]" />
          <div className="absolute right-[-14%] bottom-[-24%] h-[24rem] w-[24rem] rounded-full bg-chart-2/10 blur-[110px]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(1_0_0/0.03)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0/0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_72%)]" />
        </div>

        <Container className="py-20 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-foreground/80 backdrop-blur">
              <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
              Plantilla base · Next.js 16 · SEO + Firebase
            </span>

            <h1 className="mt-6 font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Plantilla Next.js con{" "}
              <span className="bg-[linear-gradient(90deg,#93c5fd,#818cf8,#c084fc)] bg-clip-text text-transparent">
                SEO, Firebase y Firestore
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">
              {siteConfig.description}
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 gap-2 px-5",
                )}
              >
                Iniciar sesión
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href={siteConfig.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 gap-2 border-white/10 bg-white/5 px-5 backdrop-blur hover:bg-white/10",
                )}
              >
                <GitHubIcon className="size-4" />
                Ver en GitHub
              </Link>
            </div>
          </div>

          <section aria-labelledby="features-title" className="mt-20 sm:mt-24">
            <h2
              id="features-title"
              className="text-center text-sm font-medium tracking-[0.2em] text-muted-foreground uppercase"
            >
              Todo lo necesario para empezar
            </h2>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <Card
                    key={feature.title}
                    className="border border-white/10 bg-card/50 backdrop-blur"
                  >
                    <CardHeader className="gap-3">
                      <span className="flex size-9 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                        <Icon
                          className="size-4 text-primary"
                          aria-hidden="true"
                        />
                      </span>
                      <h3 className="font-heading text-base font-medium">
                        {feature.title}
                      </h3>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        </Container>
      </main>
    </>
  );
}
