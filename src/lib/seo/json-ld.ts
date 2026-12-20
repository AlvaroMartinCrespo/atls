import { absoluteImageUrl, absoluteUrl } from "./metadata";
import { siteConfig } from "@/lib/site";

const WEBSITE_ID = `${siteConfig.url}/#website`;
const PERSON_ID = `${siteConfig.url}/#${siteConfig.author.id}`;
const APP_ID = `${siteConfig.url}/#app`;

export type JsonLdObject = Record<string, unknown>;

/**
 * Entidad raíz del sitio (Person/Organization + WebSite). Se inyecta una sola
 * vez en el layout raíz; el resto de bloques la referencian por `@id`.
 */
export function buildRootJsonLd(): JsonLdObject {
  const author = siteConfig.author;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": author.type,
        "@id": PERSON_ID,
        name: author.name,
        alternateName: siteConfig.name,
        url: author.url,
        image: absoluteImageUrl(author.image),
        jobTitle: author.jobTitle,
        knowsAbout: [...author.knowsAbout],
        worksFor: {
          "@type": "Organization",
          name: siteConfig.name,
          url: siteConfig.url,
        },
        sameAs: [...author.sameAs],
        ...(author.email ? { email: author.email } : {}),
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: siteConfig.name,
        alternateName: siteConfig.shortName,
        url: siteConfig.url,
        description: siteConfig.description,
        inLanguage: siteConfig.language,
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "WebApplication",
        "@id": APP_ID,
        name: siteConfig.name,
        url: siteConfig.url,
        description: siteConfig.description,
        applicationCategory: "TravelApplication",
        operatingSystem: "Web",
        browserRequirements: "Requiere JavaScript y WebGL.",
        inLanguage: siteConfig.language,
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": PERSON_ID },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "EUR",
        },
      },
    ],
  };
}

/** WebPage genérica para páginas estáticas públicas. */
export function buildWebPageJsonLd({
  path,
  name,
  description,
}: {
  path: string;
  name: string;
  description: string;
}): JsonLdObject {
  const url = absoluteUrl(path);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: siteConfig.language,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PERSON_ID },
      },
    ],
  };
}

/** BreadcrumbList a partir de una lista ordenada de migas. */
export function buildBreadcrumbJsonLd(
  items: readonly { name: string; path: string }[],
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** CollectionPage + ItemList para listados (blog, proyectos, catálogo...). */
export function buildCollectionPageJsonLd({
  path,
  name,
  description,
  items,
}: {
  path: string;
  name: string;
  description: string;
  items: readonly { name: string; path: string }[];
}): JsonLdObject {
  const url = absoluteUrl(path);
  const listId = `${url}#itemlist`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: siteConfig.language,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": listId },
      },
      {
        "@type": "ItemList",
        "@id": listId,
        name,
        numberOfItems: items.length,
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(item.path),
          name: item.name,
        })),
      },
    ],
  };
}

export type ArticleJsonLdInput = {
  path: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  datePublished: string;
  dateModified?: string | null;
  tags?: readonly string[];
  section?: string;
  contentHtml: string;
  breadcrumbs?: readonly { name: string; path: string }[];
};

/** BlogPosting (+ BreadcrumbList opcional) para artículos/posts. */
export function buildArticleJsonLd({
  path,
  title,
  description,
  imageUrl,
  datePublished,
  dateModified,
  tags,
  section,
  contentHtml,
  breadcrumbs,
}: ArticleJsonLdInput): JsonLdObject {
  const url = absoluteUrl(path);
  const plainBody = contentHtml
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const graph: JsonLdObject[] = [
    {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: title,
      description,
      ...(imageUrl ? { image: absoluteImageUrl(imageUrl) } : {}),
      url,
      datePublished: new Date(datePublished).toISOString(),
      dateModified: new Date(dateModified ?? datePublished).toISOString(),
      ...(tags && tags.length > 0 ? { keywords: tags.join(", ") } : {}),
      ...(section ? { articleSection: section } : {}),
      inLanguage: siteConfig.language,
      articleBody: plainBody,
      author: {
        "@id": PERSON_ID,
        "@type": siteConfig.author.type,
        name: siteConfig.author.name,
        url: siteConfig.author.url,
      },
      publisher: { "@id": PERSON_ID },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
    },
  ];

  if (breadcrumbs && breadcrumbs.length > 0) {
    graph.push(
      buildBreadcrumbJsonLd(breadcrumbs) as unknown as JsonLdObject,
    );
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
