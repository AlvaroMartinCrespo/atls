/**
 * Configuración central del sitio.
 * Cambia estos valores al crear un proyecto nuevo a partir de la plantilla:
 * se usan en metadata, JSON-LD, sitemap, robots, manifest, RSS y llms.txt.
 */

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined) ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined) ??
  "http://localhost:3000";

export const siteConfig = {
  name: "Orion",
  shortName: "Orion",
  title: "Orion — Plantilla Next.js con SEO, Firebase y Tailwind",
  tagline: "Plantilla escalable para productos web",
  description:
    "Plantilla escalable en Next.js con SEO técnico, autenticación con Firebase, base de datos Firestore, Tailwind CSS y una interfaz moderna en modo oscuro.",
  llmsSummary:
    "Plantilla base para crear aplicaciones web con Next.js 16 (App Router), SEO técnico completo, autenticación con Firebase y Firestore.",
  url: rawSiteUrl.replace(/\/+$/, ""),
  locale: "es_ES",
  language: "es-ES",
  category: "technology",
  keywords: [
    "plantilla Next.js",
    "SEO Next.js",
    "Firebase Auth",
    "Firestore",
    "TypeScript",
    "Tailwind CSS",
    "dashboard",
    "aplicación web escalable",
  ],
  repoUrl: "https://github.com/AlvaroMartinCrespo/orion",
  author: {
    type: "Person" as const,
    id: "person",
    name: "Álvaro Martín Crespo",
    url: "https://github.com/AlvaroMartinCrespo",
    image: "/images/og-cover.jpg",
    jobTitle: "Desarrollador de software",
    knowsAbout: ["Next.js", "React", "TypeScript", "Firebase", "SEO técnico"],
    sameAs: ["https://github.com/AlvaroMartinCrespo"],
    email: "",
  },
  twitter: {
    // Rellena con el handle de la marca/autor (incluyendo @) cuando exista.
    site: "",
    creator: "",
  },
  ogImage: {
    url: "/images/og-cover.jpg",
    width: 1200,
    height: 630,
    alt: "Orion — plantilla Next.js con SEO y Firebase",
    type: "image/jpeg",
  },
  themeColor: "#0a0a0f",
  colors: {
    background: "#0a0a0f",
    foreground: "#f3f4f6",
    primary: "#7dd3fc",
  },
} as const;
