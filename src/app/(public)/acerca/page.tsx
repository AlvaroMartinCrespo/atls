import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Compass, Database, Globe2, ImageIcon } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { JsonLd } from "@/components/seo/json-ld";
import { buildWebPageJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "Acerca de atls",
  description:
    "atls es un atlas personal en forma de mapa oscuro: marca los países, ciudades y lugares que has visitado y consulta fotos de cada sitio.",
  path: "/acerca",
  keywords: siteConfig.keywords,
});

const steps = [
  {
    number: "01",
    icon: Globe2,
    title: "Marca lo que has visitado",
    description:
      "Pulsa un país o una ciudad en el mapa, o búscalo por nombre. Un rombo señala las ciudades y un relleno marrón claro, los países. Si visitas una ciudad, su país ya cuenta como visitado y la lista los agrupa.",
  },
  {
    number: "02",
    icon: ImageIcon,
    title: "Mira sus fotos",
    description:
      "Cada lugar muestra una hoja de contactos con imágenes de Wikimedia Commons y Wikidata, con autor y licencia visibles.",
  },
  {
    number: "03",
    icon: Database,
    title: "Guarda tu atlas privado",
    description:
      "Tus lugares se guardan en Firestore bajo tu propia cuenta. Ningún otro usuario puede leerlos.",
  },
] as const;

const sources = [
  {
    name: "Natural Earth",
    detail: "Polígonos de países (Admin 0 – 50m) simplificados para colorear lo visitado.",
  },
  {
    name: "OpenFreeMap / OpenStreetMap",
    detail: "Teselas vectoriales del mapa base y geocodificación con Photon y Nominatim.",
  },
  {
    name: "Wikidata y Wikimedia Commons",
    detail: "Fotos de ciudades, puntos y patrimonio de la UNESCO, con su atribución.",
  },
] as const;

const included = [
  "Login solo con Google mediante Firebase Auth",
  "Nombre visible personalizado: te lo pedimos la primera vez que entras",
  "Mapa oscuro con retícula cada 30° y zoom accesible",
  "Lista jerárquica: cada país agrupa sus ciudades y lugares visitados",
  "Países marcados, países con solo ciudades visitadas y puntos libres",
  "Buscador con teclado (atajo /) y navegación por flechas",
  "Panel de fotos con autor y licencia, y lista de lugares con filtros",
  "Diseño responsive con hoja inferior y barra flotante en móvil",
] as const;

export default function AcercaPage() {
  const jsonLd = buildWebPageJsonLd({
    path: "/acerca",
    name: `Acerca de ${siteConfig.name}`,
    description: siteConfig.description,
  });

  return (
    <>
      <JsonLd id="json-ld-acerca" data={jsonLd} />

      <main id="contenido" className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(58,51,43,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(58,51,43,0.6) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />

        <Container className="relative z-10 py-12 sm:py-20">
          <header className="max-w-2xl">
            <p className="font-mono text-[11px] tracking-[0.22em] text-arena uppercase">
              Acerca · {siteConfig.name}
            </p>
            <h1 className="mt-3 font-display text-4xl leading-tight font-semibold text-papel sm:text-5xl">
              Los sitios donde has estado, sobre una lámina oscura.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-arena sm:text-lg">
              {siteConfig.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex h-11 items-center gap-2 bg-kraft px-5 text-sm font-bold text-tinta transition-colors hover:bg-kraft-suave"
              >
                Abrir mi atlas
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href={siteConfig.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 border border-linea px-5 text-sm text-papel transition-colors hover:border-kraft"
              >
                Ver código en GitHub
              </Link>
            </div>
          </header>

          <section aria-labelledby="como-funciona" className="mt-12 sm:mt-20">
            <h2
              id="como-funciona"
              className="font-mono text-[11px] tracking-[0.22em] text-arena uppercase"
            >
              Cómo funciona
            </h2>
            <div className="mt-5 grid gap-px border border-linea bg-linea sm:grid-cols-3">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <article key={step.number} className="bg-tinta-2 p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs tracking-[0.14em] text-kraft">
                        {step.number}
                      </span>
                      <Icon className="size-5 text-arena" aria-hidden="true" />
                    </div>
                    <h3 className="mt-6 font-display text-xl font-medium text-papel">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-arena">
                      {step.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          <div className="mt-12 grid gap-10 sm:mt-20 sm:gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <section aria-labelledby="incluye">
              <h2
                id="incluye"
                className="font-mono text-[11px] tracking-[0.22em] text-arena uppercase"
              >
                Qué incluye
              </h2>
              <ul className="mt-5 space-y-3 border-t border-linea pt-5">
                {included.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-papel">
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-kraft"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="fuentes">
              <h2
                id="fuentes"
                className="font-mono text-[11px] tracking-[0.22em] text-arena uppercase"
              >
                Fuentes y atribuciones
              </h2>
              <dl className="mt-5 divide-y divide-linea border-y border-linea">
                {sources.map((source) => (
                  <div key={source.name} className="py-4">
                    <dt className="flex items-center gap-2 font-display text-lg text-papel">
                      <Compass className="size-4 text-kraft" aria-hidden="true" />
                      {source.name}
                    </dt>
                    <dd className="mt-1 pl-6 text-sm leading-relaxed text-arena">
                      {source.detail}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 font-mono text-[11px] leading-relaxed tracking-[0.04em] text-arena">
                © OpenStreetMap contributors · Natural Earth · Wikimedia
                Commons · Wikidata
              </p>
            </section>
          </div>
        </Container>
      </main>
    </>
  );
}
