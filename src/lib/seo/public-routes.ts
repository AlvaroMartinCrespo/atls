import type { MetadataRoute } from "next";

type ChangeFrequency = NonNullable<
  MetadataRoute.Sitemap[number]["changeFrequency"]
>;

export type PublicRoute = {
  path: string;
  title: string;
  description: string;
  changeFrequency: ChangeFrequency;
  priority: number;
  lastModified?: string;
};

/**
 * Registro único de páginas públicas indexables.
 * Se usa para generar `sitemap.xml` y `llms.txt`.
 * El mapa (`/`) es privado y se marca con `noindex` en su metadata.
 */
export const publicRoutes: readonly PublicRoute[] = [
  {
    path: "/acerca",
    title: "Acerca de atls",
    description:
      "Qué es atls, cómo funciona el mapa de lugares visitados y qué fuentes de datos abiertas utiliza.",
    changeFrequency: "monthly",
    priority: 1,
  },
];
