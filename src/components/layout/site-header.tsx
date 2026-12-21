import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { siteConfig } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-linea bg-tinta/95 pt-[env(safe-area-inset-top)]">
      <Container className="flex h-16 items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/acerca"
          className="flex items-baseline gap-3"
          aria-label={`${siteConfig.name} — Acerca`}
        >
          <span className="font-display text-2xl leading-none font-semibold text-papel">
            {siteConfig.name}
          </span>
          <span className="hidden font-mono text-[10px] tracking-[0.18em] text-arena uppercase sm:inline">
            atlas personal
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/acerca"
            aria-current="page"
            className="inline-flex h-11 items-center px-2.5 text-sm text-arena transition-colors hover:text-papel sm:px-3"
          >
            Acerca
          </Link>
          <Link
            href="/login"
            className="inline-flex h-11 items-center border border-kraft bg-kraft px-3 text-sm font-bold text-tinta transition-colors hover:border-kraft-suave hover:bg-kraft-suave sm:px-4"
          >
            Abrir el mapa
          </Link>
        </nav>
      </Container>
    </header>
  );
}
