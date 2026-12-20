import "server-only";

import {
  fileNameFromCommonsUrl,
  WIKIMEDIA_USER_AGENT,
  type PhotoEntry,
} from "./commons";

const REVALIDATE = 60 * 60 * 24 * 7;
const WIKIDATA_API = "https://www.wikidata.org/w/api.php";
const SPARQL_ENDPOINT = "https://query.wikidata.org/sparql";
const REQUEST_TIMEOUT_MS = 4500;
const SPARQL_TIMEOUT_MS = 3000;

type WikibaseClaimsResponse = {
  claims?: Record<
    string,
    {
      mainsnak?: {
        datavalue?: {
          value?: unknown;
        };
      };
    }[]
  >;
};

type SparqlResponse = {
  results?: {
    bindings?: {
      itemLabel?: { value?: string };
      img?: { value?: string };
    }[];
  };
};

export type WikidataPlaceProps = {
  p18?: string;
  p373?: string;
};

function cleanImageValue(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? fileNameFromCommonsUrl(trimmed) || undefined : undefined;
}

async function fetchClaim(qid: string, property: string): Promise<unknown> {
  try {
    const params = new URLSearchParams({
      action: "wbgetclaims",
      entity: qid,
      property,
      format: "json",
    });

    const response = await fetch(`${WIKIDATA_API}?${params.toString()}`, {
      headers: {
        "User-Agent": WIKIMEDIA_USER_AGENT,
        Accept: "application/json",
      },
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      return undefined;
    }

    const data = (await response.json()) as WikibaseClaimsResponse;
    return data.claims?.[property]?.[0]?.mainsnak?.datavalue?.value;
  } catch (error) {
    console.error("[photos/wikidata] Error al leer la entidad:", error);
    return undefined;
  }
}

/** Imagen principal (P18) y categoría de Commons (P373) de una entidad. */
export async function getWikidataPlaceProps(
  qid: string,
): Promise<WikidataPlaceProps> {
  if (!/^Q\d+$/.test(qid)) {
    return {};
  }

  // Dos consultas pequeñas en paralelo (~0,3 s) en lugar de la entidad completa.
  const [rawImage, rawCategory] = await Promise.all([
    fetchClaim(qid, "P18"),
    fetchClaim(qid, "P373"),
  ]);

  return {
    p18: cleanImageValue(rawImage),
    p373:
      typeof rawCategory === "string" && rawCategory.trim()
        ? rawCategory.trim()
        : undefined,
  };
}

async function sparql(query: string): Promise<PhotoEntry[] | null> {
  try {
    const params = new URLSearchParams({ format: "json", query });
    const response = await fetch(`${SPARQL_ENDPOINT}?${params.toString()}`, {
      headers: {
        "User-Agent": WIKIMEDIA_USER_AGENT,
        Accept: "application/sparql-results+json",
      },
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(SPARQL_TIMEOUT_MS),
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as SparqlResponse;
    const entries: PhotoEntry[] = [];

    for (const binding of data.results?.bindings ?? []) {
      const rawImage = binding.img?.value;
      if (!rawImage) continue;
      const fileName = fileNameFromCommonsUrl(rawImage);
      if (!fileName) continue;
      entries.push({
        fileName,
        title: binding.itemLabel?.value?.trim() || undefined,
      });
    }

    return entries;
  } catch (error) {
    console.error("[photos/wikidata] Error en SPARQL:", error);
    return null;
  }
}

/**
 * Fotos de lo más importante del país: primero Patrimonio de la Humanidad
 * (UNESCO) con imagen, ordenado por número de artículos; si hay pocos,
 * se completa con atracciones turísticas.
 */
export async function getCountryHeritageEntries(
  countryQid: string,
  limit = 12,
): Promise<PhotoEntry[]> {
  if (!/^Q\d+$/.test(countryQid)) {
    return [];
  }

  const heritageQuery = `
    SELECT ?item ?itemLabel ?img ?links WHERE {
      ?item wdt:P1435 wd:Q9259 ;
            wdt:P17 wd:${countryQid} ;
            wdt:P18 ?img ;
            wikibase:sitelinks ?links .
      SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }
    }
    ORDER BY DESC(?links)
    LIMIT ${limit}
  `;

  const heritage = await sparql(heritageQuery);

  // Si el endpoint SPARQL falla o tarda, no encadenamos otra consulta lenta:
  // las fotos de Wikipedia/Commons ya cubren la mayor parte de los países.
  if (heritage === null) {
    return [];
  }

  if (heritage.length >= 6) {
    return dedupeEntries(heritage, limit);
  }

  const attractionsQuery = `
    SELECT ?item ?itemLabel ?img ?links WHERE {
      ?item wdt:P31 wd:Q570116 ;
            wdt:P17 wd:${countryQid} ;
            wdt:P18 ?img ;
            wikibase:sitelinks ?links .
      SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". }
    }
    ORDER BY DESC(?links)
    LIMIT ${limit}
  `;

  const attractions = await sparql(attractionsQuery);
  if (attractions === null) {
    return dedupeEntries(heritage, limit);
  }

  return dedupeEntries([...heritage, ...attractions], limit);
}

function dedupeEntries(entries: PhotoEntry[], limit: number): PhotoEntry[] {
  const seen = new Set<string>();
  const result: PhotoEntry[] = [];

  for (const entry of entries) {
    const key = entry.fileName.toLowerCase();
    if (!entry.fileName || seen.has(key)) continue;
    seen.add(key);
    result.push(entry);
    if (result.length >= limit) break;
  }

  return result;
}
