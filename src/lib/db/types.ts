/**
 * Tipo base de un post/artículo guardado en Firestore (colección `posts`).
 * Se usa en `src/lib/db/posts.ts`, `sitemap.ts`, `feed.xml`, `llms.txt` y
 * sirve de ejemplo para nuevas colecciones.
 */
export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  tags: string[];
  topic: string;
  imageUrl: string | null;
  imageAlt: string | null;
  imageCredit: { name: string; url: string } | null;
  published: boolean;
  /** Fecha ISO 8601. */
  date: string;
  /** Fecha ISO 8601 de la última modificación. */
  updatedAt: string | null;
};
