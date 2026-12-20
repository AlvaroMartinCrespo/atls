import type { MetadataRoute } from "next";

import { getAllPosts } from "@/lib/db/posts";
import { absoluteUrl } from "@/lib/seo/metadata";
import { publicRoutes } from "@/lib/seo/public-routes";
import { escapeXml } from "@/lib/seo/xml";

export const revalidate = 1800;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();

  const staticPages: MetadataRoute.Sitemap = publicRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: route.lastModified ? new Date(route.lastModified) : new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  // Cuando existan páginas `/blog/[slug]` que consuman `getAllPosts`, sus URLs
  // se añadirán automáticamente aquí.
  const postPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/blog/${encodeURIComponent(post.slug)}`),
    lastModified: new Date(post.updatedAt ?? post.date),
    changeFrequency: "weekly",
    priority: 0.9,
    images: post.imageUrl ? [escapeXml(post.imageUrl)] : undefined,
  }));

  return [...staticPages, ...postPages];
}
