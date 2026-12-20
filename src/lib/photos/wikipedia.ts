import "server-only";

import {
  isBlockedPhotoName,
  normalizeFileName,
  stripHtml,
  WIKIMEDIA_USER_AGENT,
  type PhotoEntry,
} from "./commons";

const REVALIDATE = 60 * 60 * 24 * 7;
const TIMEOUT_MS = 4500;

type MediaListItem = {
  type?: string;
  title?: string;
  caption?: { text?: string } | string;
};

type MediaListResponse = {
  items?: MediaListItem[];
};

function captionText(caption: MediaListItem["caption"]): string {
  if (typeof caption === "string") {
    return stripHtml(caption);
  }
  if (caption && typeof caption.text === "string") {
    return stripHtml(caption.text);
  }
  return "";
}

/**
 * Imágenes JPEG de la página de Wikipedia en español, en el orden del artículo
 * (la principal primero). Es una petición ligera (~0,2–0,5 s) que complementa
 * a la imagen P18 de Wikidata; las fotos se completan luego con sus metadatos
 * de Commons en un único lote.
 */
export async function getWikipediaMediaEntries(
  title: string,
  limit = 24,
): Promise<PhotoEntry[]> {
  const cleanTitle = title.trim();
  if (!cleanTitle) {
    return [];
  }

  try {
    const encoded = encodeURIComponent(cleanTitle.replace(/ /g, "_"));
    const response = await fetch(
      `https://es.wikipedia.org/api/rest_v1/page/media-list/${encoded}`,
      {
        headers: {
          "User-Agent": WIKIMEDIA_USER_AGENT,
          Accept: "application/json",
        },
        next: { revalidate: REVALIDATE },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );

    if (!response.ok) {
      return [];
    }

    const data = (await response.json()) as MediaListResponse;
    const entries: PhotoEntry[] = [];
    const seen = new Set<string>();

    for (const item of data.items ?? []) {
      if (entries.length >= limit) break;
      if (item.type !== "image" || typeof item.title !== "string") continue;

      const fileName = normalizeFileName(item.title);
      if (!fileName || !/\.(jpe?g)$/i.test(fileName)) continue;
      if (isBlockedPhotoName(fileName)) continue;

      const key = fileName.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const caption = captionText(item.caption);
      entries.push({
        fileName,
        title: caption && caption.length <= 80 ? caption : undefined,
      });
    }

    return entries;
  } catch (error) {
    console.error("[photos/wikipedia] Error al leer la página:", error);
    return [];
  }
}
