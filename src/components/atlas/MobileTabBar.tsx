"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { List as ListIcon, Map as MapIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Navegación inferior móvil. Es fija (no acompaña al scroll) y flota sobre el
 * contenido con un acabado «liquid glass».
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const isList = pathname === "/lista";

  return (
    <nav
      aria-label="Vistas del atlas"
      className="atls-liquid-glass fixed bottom-[calc(0.85rem+env(safe-area-inset-bottom))] left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full p-1 md:hidden"
    >
      <Link
        href="/"
        aria-current={!isList ? "page" : undefined}
        className={cn(
          "inline-flex h-11 min-w-[104px] items-center justify-center gap-2 rounded-full px-4 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors",
          !isList
            ? "bg-white/15 text-papel shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
            : "text-arena hover:text-papel",
        )}
      >
        <MapIcon className="size-4" aria-hidden="true" />
        Mapa
      </Link>
      <Link
        href="/lista"
        aria-current={isList ? "page" : undefined}
        className={cn(
          "inline-flex h-11 min-w-[104px] items-center justify-center gap-2 rounded-full px-4 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors",
          isList
            ? "bg-white/15 text-papel shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
            : "text-arena hover:text-papel",
        )}
      >
        <ListIcon className="size-4" aria-hidden="true" />
        Lista
      </Link>
    </nav>
  );
}
