import { absoluteUrl } from "@/lib/seo/metadata";
import { publicRoutes } from "@/lib/seo/public-routes";
import { siteConfig } from "@/lib/site";

export const revalidate = 3600;

export function GET() {
  const pages = publicRoutes
    .map(
      (route) =>
        `- [${route.title}](${absoluteUrl(route.path)}): ${route.description}`,
    )
    .join("\n");

  const body = `# ${siteConfig.name} — ${siteConfig.title}

> ${siteConfig.description}

${siteConfig.llmsSummary}

## Páginas públicas

${pages}

## Notas

- El mapa personal vive en \`/\` y requiere iniciar sesión; no se indexa.
- El acceso está en \`/login\` y no se indexa.
- Los datos de cada usuario son privados en Firestore bajo \`users/{uid}/places/{placeId}\`.
- Atribuciones: © OpenStreetMap contributors, OpenFreeMap, Natural Earth, Wikidata y Wikimedia Commons.

## Código

- Repositorio: ${siteConfig.repoUrl}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
