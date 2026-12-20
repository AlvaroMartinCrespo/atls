import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";

export type BreadcrumbItem = {
  name: string;
  path: string;
};

type BreadcrumbsProps = Readonly<{
  items: readonly BreadcrumbItem[];
}>;

/**
 * Migas de pan visibles + `BreadcrumbList` en JSON-LD.
 * Úsalas en cualquier página con más de un nivel de profundidad.
 */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;

            return (
              <li key={item.path} className="inline-flex items-center gap-1.5">
                {isLast ? (
                  <span aria-current="page" className="text-foreground">
                    {item.name}
                  </span>
                ) : (
                  <>
                    <Link
                      href={item.path}
                      className="transition-colors hover:text-foreground"
                    >
                      {item.name}
                    </Link>
                    <ChevronRight
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={buildBreadcrumbJsonLd(items)} />
    </>
  );
}
