import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site";

export const revalidate = 1800;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Rutas privadas y técnicas que no deben indexarse. El mapa (`/`)
        // es privado y se marca con `noindex` en su propia metadata.
        disallow: ["/login", "/api/"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
