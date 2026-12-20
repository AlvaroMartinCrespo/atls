import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/seo/metadata";
import { publicRoutes } from "@/lib/seo/public-routes";

export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
