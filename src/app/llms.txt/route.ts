import { getAllPosts } from "@/lib/db/posts";
import { absoluteUrl } from "@/lib/seo/metadata";
import { publicRoutes } from "@/lib/seo/public-routes";
import { siteConfig } from "@/lib/site";

export const revalidate = 3600;

export async function GET() {
  const posts = await getAllPosts();
  const host = new URL(siteConfig.url).host;

  const pages = publicRoutes
    .map(
      (route) =>
        `- [${route.title}](${absoluteUrl(route.path)}): ${route.description}`,
    )
    .join("\n");

  const postsSection =
    posts.length > 0
      ? `\n## Posts recientes del blog\n\n${posts
          .slice(0, 50)
          .map(
            (post) =>
              `- [${post.title}](${absoluteUrl(`/blog/${encodeURIComponent(post.slug)}`)}): ${post.excerpt} (tags: ${post.tags.join(", ")})`,
          )
          .join("\n")}\n`
      : "";

  const body = `# ${siteConfig.name} — ${host}

> ${siteConfig.description}

${siteConfig.llmsSummary}

## Páginas

${pages}
${postsSection}`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
