/**
 * Configuración central del sitio.
 * Se usa en metadata, JSON-LD, sitemap, robots, manifest, RSS y llms.txt.
 */

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined) ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
  "http://localhost:3000";

export const siteConfig = {
  name: "atls",
  shortName: "atls",
  title: "atls — Tu atlas personal de lugares visitados",
  tagline: "Un mapa para recordar dónde has estado",
  description:
    "Mapa oscuro personal para marcar los países, ciudades y lugares que has visitado, ver fotos de cada sitio y guardar tu propio atlas privado.",
  llmsSummary:
    "atls es una aplicación web personal con un mapa mundial oscuro donde cada persona marca los países, ciudades y lugares que ha visitado, consulta fotos de Wikimedia Commons y guarda sus datos privados con Firebase.",
  url: rawSiteUrl.replace(/\/+$/, ""),
  locale: "es_ES",
  language: "es-ES",
  category: "travel",
  keywords: [
    "atlas personal",
    "lugares visitados",
    "mapa de viajes",
    "mapa del mundo",
    "diario de viaje",
    "Next.js",
    "MapLibre",
    "Firebase",
  ],
  repoUrl: "https://github.com/AlvaroMartinCrespo/atls",
  author: {
    type: "Person" as const,
    id: "person",
    name: "Álvaro Martín Crespo",
    url: "https://github.com/AlvaroMartinCrespo",
    image: "/images/og-cover.jpg",
    jobTitle: "Desarrollador de software",
    knowsAbout: ["Next.js", "React", "TypeScript", "MapLibre", "Firebase"],
    sameAs: ["https://github.com/AlvaroMartinCrespo"],
    email: "",
  },
  twitter: {
    site: "",
    creator: "",
  },
  ogImage: {
    url: "/images/og-cover.jpg",
    width: 1200,
    height: 630,
    alt: "atls — un atlas personal oscuro con países visitados en marrón claro",
    type: "image/jpeg",
  },
  themeColor: "#14110f",
  colors: {
    background: "#14110f",
    foreground: "#e8dcc8",
    primary: "#c8a27a",
  },
} as const;
