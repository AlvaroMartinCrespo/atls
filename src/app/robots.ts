import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site";

export const revalidate = 1800;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Rutas privadas y técnicas: nunca deben indexarse.
        disallow: ["/dashboard", "/login", "/admin", "/api/"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
