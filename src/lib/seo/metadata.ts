import type { Metadata } from "next";

import { siteConfig } from "@/lib/site";

export type PageImage = {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
  type?: string;
};

export type PageMetadataOptions = {
  /** Título de la página. Por defecto se aplica el template global `%s | Sitio`. */
  title: string;
  /** Descripción única de 140-160 caracteres. */
  description: string;
  /** Ruta relativa empezando por `/`. Se usa para canonical, Open Graph y Twitter. */
  path: string;
  /** Si es `true`, el título no lleva el template global (útil para la home). */
  absoluteTitle?: boolean;
  keywords?: readonly string[];
  /** Marca la página como privada (`noindex, nofollow`). */
  noIndex?: boolean;
  type?: "website" | "profile" | "article";
  image?: PageImage;
  publishedTime?: string;
  modifiedTime?: string;
  authors?: readonly string[];
  tags?: readonly string[];
};

/** Devuelve la URL absoluta del sitio a partir de una ruta relativa. */
export function absoluteUrl(path = "/"): string {
  if (!path || path === "/") {
    return siteConfig.url;
  }

  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** URL absoluta de una imagen (acepta rutas relativas o URLs completas). */
export function absoluteImageUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return absoluteUrl(url);
}

/**
 * Genera la metadata completa de una página: title, description, canonical,
 * robots, Open Graph y Twitter Card. Úsala en todas las páginas públicas y
 * privadas para no olvidar ninguna etiqueta.
 */
export function createPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  keywords,
  noIndex = false,
  type = "website",
  image,
  publishedTime,
  modifiedTime,
  authors,
  tags,
}: PageMetadataOptions): Metadata {
  const pageUrl = absoluteUrl(path);
  const fullTitle = absoluteTitle ? title : `${title} | ${siteConfig.name}`;

  const imageUrl = image?.url ?? siteConfig.ogImage.url;
  const images = [
    {
      url: absoluteImageUrl(imageUrl),
      width: image?.width ?? siteConfig.ogImage.width,
      height: image?.height ?? siteConfig.ogImage.height,
      alt: image?.alt ?? siteConfig.ogImage.alt,
      type: image?.type ?? siteConfig.ogImage.type,
    },
  ];

  const robots: Metadata["robots"] = noIndex
    ? { index: false, follow: false }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      };

  const openGraph = {
    type,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    url: pageUrl,
    title: fullTitle,
    description,
    images,
    ...(type === "article"
      ? {
          publishedTime,
          modifiedTime,
          authors: authors ? [...authors] : undefined,
          tags: tags ? [...tags] : undefined,
        }
      : {}),
  } as NonNullable<Metadata["openGraph"]>;

  const twitter: Metadata["twitter"] = {
    card: "summary_large_image",
    ...(siteConfig.twitter.site ? { site: siteConfig.twitter.site } : {}),
    ...(siteConfig.twitter.creator
      ? { creator: siteConfig.twitter.creator }
      : {}),
    title: fullTitle,
    description,
    images: [images[0].url],
  };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords && keywords.length > 0
      ? { keywords: [...keywords] }
      : {}),
    alternates: { canonical: path },
    robots,
    openGraph,
    twitter,
  };
}
