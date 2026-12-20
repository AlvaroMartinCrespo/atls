import Link from "next/link";

import { GitHubIcon } from "@/components/icons/github-icon";
import { Container } from "@/components/layout/Container";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-background/70 backdrop-blur-xl">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-[0.2em] text-foreground uppercase"
          aria-label={`${siteConfig.name} — Inicio`}
        >
          <span
            aria-hidden="true"
            className="relative flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/5"
          >
            <span className="absolute h-px w-5 -rotate-25 rounded-full bg-primary/80" />
            <span className="size-2 rounded-full bg-primary shadow-[0_0_12px_var(--color-primary)]" />
          </span>
          {siteConfig.name}
        </Link>

        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-2"
        >
          <Link
            href={siteConfig.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "hidden gap-2 text-muted-foreground hover:text-foreground sm:inline-flex",
            )}
          >
            <GitHubIcon className="size-4" />
            GitHub
          </Link>
          <Link
            href="/login"
            className={cn(buttonVariants({ size: "sm" }), "h-9 px-4")}
          >
            Iniciar sesión
          </Link>
        </nav>
      </Container>
    </header>
  );
}
