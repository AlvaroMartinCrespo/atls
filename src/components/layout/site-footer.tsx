import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-linea">
      <Container className="flex flex-col gap-3 py-8 text-xs text-arena sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono tracking-[0.04em]">
          © {new Date().getFullYear()} {siteConfig.name} · Hecho para uso
          personal
        </p>
        <nav
          aria-label="Navegación del pie"
          className="flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          <Link href="/acerca" className="transition-colors hover:text-papel">
            Acerca
          </Link>
          <Link href="/login" className="transition-colors hover:text-papel">
            Entrar
          </Link>
          <Link
            href={siteConfig.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-papel"
          >
            GitHub
          </Link>
        </nav>
      </Container>
    </footer>
  );
}
