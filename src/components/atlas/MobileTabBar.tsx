"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  List as ListIcon,
  Map as MapIcon,
  UserRound,
} from "lucide-react";

import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Mapa", icon: MapIcon },
  { href: "/lista", label: "Lista", icon: ListIcon },
  { href: "/previstos", label: "Previstos", icon: Bookmark },
  { href: "/perfil", label: "Perfil", icon: UserRound },
] as const;

/**
 * Navegación inferior móvil. Es fija (no acompaña al scroll) y flota sobre el
 * contenido con un acabado «liquid glass».
 */
export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Vistas del atlas"
      className="atls-liquid-glass fixed bottom-[calc(0.85rem+env(safe-area-inset-bottom))] left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full p-1 md:hidden"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-1.5 font-mono text-[10px] tracking-[0.08em] whitespace-nowrap uppercase transition-colors",
              active
                ? "bg-white/15 text-papel shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                : "text-arena hover:text-papel",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
