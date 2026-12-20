import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/5">
      <Container className="flex flex-col items-center justify-between gap-3 py-8 text-xs text-muted-foreground sm:flex-row">
        <p>
          © {new Date().getFullYear()} {siteConfig.name}. Plantilla base lista
          para escalar.
        </p>
        <nav aria-label="Navegación del pie" className="flex items-center gap-5">
          <Link href="/" className="transition-colors hover:text-foreground">
            Inicio
          </Link>
          <Link
            href="/login"
            className="transition-colors hover:text-foreground"
          >
            Acceder
          </Link>
          <Link
            href={siteConfig.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-foreground"
          >
            GitHub
          </Link>
        </nav>
      </Container>
    </footer>
  );
}
