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
 * Se usa para generar `sitemap.xml` y `llms.txt`. Añade aquí cada página
 * pública nueva (about, servicios, blog, contacto...).
 */
export const publicRoutes: readonly PublicRoute[] = [
  {
    path: "/",
    title: "Inicio",
    description:
      "Plantilla escalable en Next.js con SEO técnico, Firebase Auth y Firestore.",
    changeFrequency: "yearly",
    priority: 1,
  },
];
