import "server-only";

import type { Photo } from "@/types/api";

export const WIKIMEDIA_USER_AGENT =
  "atls/1.0 (https://github.com/AlvaroMartinCrespo/atls; atlas personal de lugares visitados)";

const REVALIDATE = 60 * 60 * 24 * 7;
const COMMONS_API = "https://commons.wikimedia.org/w/api.php";

type ExtMetadata = Record<string, { value?: string } | undefined>;

type CommonsPage = {
  pageid?: number;
  index?: number;
  title?: string;
  imageinfo?: {
    url?: string;
    thumburl?: string;
    descriptionurl?: string;
    width?: number;
    height?: number;
    mime?: string;
    extmetadata?: ExtMetadata;
  }[];
};

type CommonsQueryResponse = {
  query?: {
    pages?: Record<string, CommonsPage>;
  };
};

const BLOCKED_NAME_PATTERN =
  /(^|[\s_\-().])(map|maps|mapa|mapas|flag|flags|bandera|banderas|coat|coats|escudo|escudos|logo|logos|plan|plans|plano|planos|diagram|diagrams|diagrama|diagramas|locator|sello|stamp|seal|icon|chart|graph|schema|orthographic|blank)([\s_\-().]|$)|locator map|location map|position map|pie chart/i;

export function normalizeFileName(value: string): string {
  let decoded = value;

  try {
    decoded = decodeURIComponent(value);
  } catch {
    // Si viene mal codificado, se usa tal cual.
  }

  return decoded
    .replace(/^https?:\/\/[^/]+\/wiki\/Special:FilePath\//i, "")
    .replace(/^(?:File|Archivo|Image|Imagen):/i, "")
    .replace(/_/g, " ")
    .split("?")[0]
    .trim();
}

export function fileNameFromCommonsUrl(url: string): string {
  const withoutQuery = url.split("?")[0];
  const marker = "Special:FilePath/";
  const raw = withoutQuery.includes(marker)
    ? withoutQuery.slice(withoutQuery.indexOf(marker) + marker.length)
    : withoutQuery.slice(withoutQuery.lastIndexOf("/") + 1);

  return normalizeFileName(raw);
}

export function isBlockedPhotoName(fileName: string): boolean {
  return BLOCKED_NAME_PATTERN.test(fileName);
}

export function cleanFileTitle(fileName: string): string {
  return fileName
    .replace(/\.[a-z0-9]{2,5}$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function stripHtml(value: string | undefined): string {
  if (!value) return "";

  return value
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/gi, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number(code)),
    )
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;
}

function cleanUrl(value: string | undefined): string {
  if (!value) return "";

  try {
    const url = new URL(value, "https://commons.wikimedia.org");
    url.protocol = "https:";
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return value;
  }
}

function isUsefulPhoto(fileName: string, mime: string, width: number): boolean {
  if (mime !== "image/jpeg") {
    return false;
  }

  if (!Number.isFinite(width) || width < 1000) {
    return false;
  }

  if (!fileName) {
    return false;
  }

  return !isBlockedPhotoName(fileName);
}

function pageToPhoto(page: CommonsPage, titleOverride?: string): Photo | null {
  const info = page.imageinfo?.[0];
  if (!info) return null;

  const fileName = normalizeFileName(page.title ?? "");
  if (!fileName) return null;

  const mime = info.mime ?? "";
  const width = info.width ?? 0;
  const height = info.height ?? 0;

  if (!isUsefulPhoto(fileName, mime, width)) {
    return null;
  }

  const thumbUrl = cleanUrl(info.thumburl ?? info.url);
  if (!thumbUrl) return null;

  const metadata = info.extmetadata ?? {};
  const author =
    truncate(stripHtml(metadata.Artist?.value) || "Autor desconocido", 80);
  const license =
    truncate(stripHtml(metadata.LicenseShortName?.value) || "Ver licencia", 48);
  const licenseUrl = cleanUrl(stripHtml(metadata.LicenseUrl?.value)) || undefined;
  const descriptionUrl =
    cleanUrl(info.descriptionurl) ||
    `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileName.replace(/ /g, "_"))}`;

  return {
    id: fileName,
    fileName,
    title: titleOverride || cleanFileTitle(fileName),
    url: thumbUrl,
    width: width || 800,
    height: height || 600,
    author,
    license,
    licenseUrl,
    descriptionUrl,
  };
}

async function commonsFetch<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": WIKIMEDIA_USER_AGENT,
        Accept: "application/json",
      },
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error("[photos/commons] Error:", error);
    return null;
  }
}

function pagesFromResponse(data: CommonsQueryResponse | null): CommonsPage[] {
  const pages = data?.query?.pages;
  if (!pages) return [];

  return Object.values(pages).sort((a, b) => {
    const aIndex = a.index ?? Number.MAX_SAFE_INTEGER;
    const bIndex = b.index ?? Number.MAX_SAFE_INTEGER;
    return aIndex - bIndex;
  });
}

export type PhotoEntry = {
  fileName: string;
  title?: string;
};

/**
 * Obtiene los metadatos de Commons (miniatura, autoría y licencia) para una
 * lista de ficheros, en lotes de 20.
 */
export async function getCommonsPhotosByFileNames(
  entries: PhotoEntry[],
  limit = 12,
): Promise<Photo[]> {
  const unique: PhotoEntry[] = [];
  const seen = new Set<string>();

  for (const entry of entries) {
    const fileName = normalizeFileName(entry.fileName);
    if (!fileName) continue;
    const key = fileName.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push({ fileName, title: entry.title });
  }

  if (unique.length === 0) return [];

  const photos: Photo[] = [];

  for (let index = 0; index < unique.length; index += 20) {
    const chunk = unique.slice(index, index + 20);
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      prop: "imageinfo",
      iiprop: "url|extmetadata|size|mime",
      iiurlwidth: "800",
      titles: chunk.map((entry) => `File:${entry.fileName}`).join("|"),
    });

    const data = await commonsFetch<CommonsQueryResponse>(
      `${COMMONS_API}?${params.toString()}`,
    );

    const pages = pagesFromResponse(data);
    const byName = new Map<string, CommonsPage>();

    for (const page of pages) {
      const key = normalizeFileName(page.title ?? "").toLowerCase();
      if (key) byName.set(key, page);
    }

    for (const entry of chunk) {
      const page = byName.get(entry.fileName.toLowerCase());
      if (!page) continue;
      const photo = pageToPhoto(page, entry.title);
      if (photo) photos.push(photo);
      if (photos.length >= limit) return photos;
    }
  }

  return photos.slice(0, limit);
}

/** Fotos cercanas a unas coordenadas (geosearch de Commons, radio en metros). */
export async function getCommonsPhotosByCoords(
  lat: number,
  lng: number,
  radius = 5000,
  limit = 12,
): Promise<Photo[]> {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return [];
  }

  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "geosearch",
    ggscoord: `${lat}|${lng}`,
    ggsradius: String(radius),
    ggsnamespace: "6",
    ggslimit: "30",
    prop: "imageinfo",
    iiprop: "url|extmetadata|size|mime",
    iiurlwidth: "800",
  });

  const data = await commonsFetch<CommonsQueryResponse>(
    `${COMMONS_API}?${params.toString()}`,
  );

  const photos: Photo[] = [];
  const seen = new Set<string>();

  for (const page of pagesFromResponse(data)) {
    const photo = pageToPhoto(page);
    if (!photo) continue;
    const key = photo.fileName.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    photos.push(photo);
    if (photos.length >= limit) break;
  }

  return photos;
}

/** Fotos de una categoría de Commons (p. ej. la propiedad P373 de Wikidata). */
export async function getCommonsPhotosByCategory(
  rawCategory: string,
  limit = 12,
): Promise<Photo[]> {
  const category = rawCategory
    .trim()
    .replace(/^Category:/i, "")
    .replace(/_/g, " ");

  if (!category) {
    return [];
  }

  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "categorymembers",
    gcmtitle: `Category:${category}`,
    gcmtype: "file",
    gcmlimit: "30",
    prop: "imageinfo",
    iiprop: "url|extmetadata|size|mime",
    iiurlwidth: "800",
  });

  const data = await commonsFetch<CommonsQueryResponse>(
    `${COMMONS_API}?${params.toString()}`,
  );

  const photos: Photo[] = [];
  const seen = new Set<string>();

  for (const page of pagesFromResponse(data)) {
    const photo = pageToPhoto(page);
    if (!photo) continue;
    const key = photo.fileName.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    photos.push(photo);
    if (photos.length >= limit) break;
  }

  return photos;
}
