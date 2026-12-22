import "server-only";

import {
  countryToCandidate,
  getCountryMeta,
  normalizeIso2,
  normalizeText,
  searchCountries,
} from "@/lib/geo/countries";
import type { PlaceCandidate, PlaceType } from "@/types/place";
import { createCandidate } from "@/types/place";

const USER_AGENT =
  "atls/1.0 (https://github.com/AlvaroMartinCrespo/atls; atlas personal de lugares visitados)";

const REVALIDATE = 60 * 60 * 24 * 7;

type PhotonFeature = {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    osm_key?: string;
    osm_value?: string;
    name?: string;
    countrycode?: string;
    country?: string;
    state?: string;
    county?: string;
    city?: string;
    type?: string;
    wikidata?: string;
    extent?: number[];
  };
};

type PhotonResponse = {
  features?: PhotonFeature[];
};

type NominatimResult = {
  place_id?: number;
  lat?: string;
  lon?: string;
  category?: string;
  type?: string;
  addresstype?: string;
  name?: string;
  display_name?: string;
  wikidata?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    hamlet?: string;
    county?: string;
    state?: string;
    country?: string;
    country_code?: string;
    postcode?: string;
  };
  extratags?: {
    wikidata?: string;
    [key: string]: string | undefined;
  };
};

const CITY_VALUES = new Set([
  "city",
  "town",
  "municipality",
  "village",
  "borough",
  "suburb",
  "hamlet",
]);

const POINT_KEYS = new Set([
  "tourism",
  "historic",
  "man_made",
  "natural",
  "leisure",
  "amenity",
  "building",
  "waterway",
  "bridge",
  "landuse",
]);

// ── Nominatim con límite de 1 petición/segundo ──────────────────────────────

let lastNominatimCall = 0;
let nominatimQueue: Promise<unknown> = Promise.resolve();

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function scheduleNominatim<T>(task: () => Promise<T>): Promise<T> {
  const run = nominatimQueue.then(async () => {
    const wait = 1100 - (Date.now() - lastNominatimCall);
    if (wait > 0) {
      await sleep(wait);
    }

    try {
      return await task();
    } finally {
      lastNominatimCall = Date.now();
    }
  });

  nominatimQueue = run.catch(() => undefined);
  return run;
}

async function fetchNominatim<T>(url: string): Promise<T | null> {
  return scheduleNominatim(async () => {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": USER_AGENT,
          "Accept-Language": "es",
          Accept: "application/json",
        },
        next: { revalidate: REVALIDATE },
      });

      if (!response.ok) {
        return null;
      }

      return (await response.json()) as T;
    } catch (error) {
      console.error("[geocode] Error en Nominatim:", error);
      return null;
    }
  });
}

// ── Normalización ───────────────────────────────────────────────────────────

function cleanQid(value: unknown): string | undefined {
  return typeof value === "string" && /^Q\d+$/.test(value) ? value : undefined;
}

function buildCandidate(input: {
  type: PlaceType;
  name: string;
  countryCode: string;
  countryName?: string;
  lat: number;
  lng: number;
  wikidataId?: string;
}): PlaceCandidate | null {
  const name = input.name.trim();
  const countryCode = normalizeIso2(input.countryCode);

  if (!name || !countryCode) {
    return null;
  }

  if (!Number.isFinite(input.lat) || !Number.isFinite(input.lng)) {
    return null;
  }

  const meta = getCountryMeta(countryCode);

  return createCandidate({
    type: input.type,
    name,
    countryCode,
    countryName: input.countryName || meta?.name || countryCode,
    lat: input.lat,
    lng: input.lng,
    wikidataId: input.wikidataId,
  });
}

// ── Photon (búsqueda principal) ─────────────────────────────────────────────

async function searchPhoton(query: string): Promise<{
  countries: PlaceCandidate[];
  cities: PlaceCandidate[];
  points: PlaceCandidate[];
  hasCloseMajorCity: boolean;
}> {
  const countries: PlaceCandidate[] = [];
  const cities: PlaceCandidate[] = [];
  const points: PlaceCandidate[] = [];
  const needle = normalizeText(query);
  let hasCloseMajorCity = false;

  const cityRank: Record<string, number> = {
    city: 0,
    town: 1,
    municipality: 2,
    borough: 3,
    suburb: 4,
    village: 5,
    hamlet: 6,
  };

  /** Distancia de edición pequeña para detectar exónimos/erratas cercanas. */
  const withinOneEdit = (a: string, b: string): boolean => {
    if (a === b) return true;
    if (a.length < 4 || b.length < 4) return false;
    if (a.startsWith(b) || b.startsWith(a)) return true;
    if (Math.abs(a.length - b.length) > 1) return false;

    let i = 0;
    let j = 0;
    let edits = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        i++;
        j++;
        continue;
      }
      if (++edits > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
    return edits + (a.length - i) + (b.length - j) <= 1;
  };
  const pointRank: Record<string, number> = {
    tourism: 0,
    historic: 0,
    man_made: 0,
    natural: 0,
    leisure: 0,
    bridge: 1,
    waterway: 1,
    building: 2,
    amenity: 2,
    landuse: 2,
  };

  const cityItems: { candidate: PlaceCandidate; rank: number; order: number }[] =
    [];
  const pointItems: { candidate: PlaceCandidate; rank: number; order: number }[] =
    [];
  let order = 0;

  try {
    const params = new URLSearchParams({
      q: query,
      limit: "15",
      lang: "en",
    });
    const response = await fetch(
      `https://photon.komoot.io/api/?${params.toString()}`,
      {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
        next: { revalidate: REVALIDATE },
      },
    );

    if (!response.ok) {
      return { countries, cities, points, hasCloseMajorCity };
    }

    const data = (await response.json()) as PhotonResponse;
    const features = data.features ?? [];

    const sorted = [...features].sort((a, b) => {
      const aPlace = a.properties?.osm_key === "place" ? 0 : 1;
      const bPlace = b.properties?.osm_key === "place" ? 0 : 1;
      return aPlace - bPlace;
    });

    for (const feature of sorted) {
      const coordinates = feature.geometry?.coordinates;
      const props = feature.properties;
      if (!coordinates || !props) continue;

      const [lng, lat] = coordinates;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

      const key = props.osm_key ?? "";
      const value = props.osm_value ?? "";
      const countryCode = normalizeIso2(props.countrycode);
      if (!countryCode) continue;

      if (key === "place" && value === "country") {
        const meta = getCountryMeta(countryCode);
        if (meta) {
          countries.push(countryToCandidate(meta));
        }
        continue;
      }

      // Photon normaliza como `type: "city"` tanto ciudades como casos
      // especiales de OSM (`place=province` en Tokio). El rango fino por
      // `osm_value` evita que aldeas con el mismo nombre adelanten a la ciudad.
      const isCityByValue = key === "place" && CITY_VALUES.has(value);
      const isNormalizedCity = key === "place" && props.type === "city";

      if (isCityByValue || isNormalizedCity) {
        const candidate = buildCandidate({
          type: "city",
          name: props.name ?? props.city ?? "",
          countryCode,
          lat,
          lng,
          wikidataId: cleanQid(props.wikidata),
        });
        if (candidate) {
          const rank = isCityByValue ? (cityRank[value] ?? 9) : 0;
          cityItems.push({ candidate, rank, order: order++ });

          if (
            rank <= 1 &&
            withinOneEdit(normalizeText(candidate.name), needle)
          ) {
            hasCloseMajorCity = true;
          }
        }
        continue;
      }

      if (POINT_KEYS.has(key)) {
        const candidate = buildCandidate({
          type: "point",
          name: props.name ?? "",
          countryCode,
          lat,
          lng,
          wikidataId: cleanQid(props.wikidata),
        });
        if (candidate) {
          pointItems.push({
            candidate,
            rank: pointRank[key] ?? 9,
            order: order++,
          });
        }
      }
    }

    cityItems.sort((a, b) => a.rank - b.rank || a.order - b.order);
    pointItems.sort((a, b) => a.rank - b.rank || a.order - b.order);
    cities.push(...cityItems.map((item) => item.candidate));
    points.push(...pointItems.map((item) => item.candidate));
  } catch (error) {
    console.error("[geocode] Error en Photon:", error);
  }

  return { countries, cities, points, hasCloseMajorCity };
}

// ── Nominatim (búsqueda de respaldo y geocodificación inversa) ───────────────

function parseNominatimResult(result: NominatimResult): PlaceCandidate | null {
  const lat = Number(result.lat);
  const lng = Number(result.lon);
  const address = result.address ?? {};
  const countryCode = normalizeIso2(address.country_code);
  if (!countryCode) return null;

  const meta = getCountryMeta(countryCode);
  const wikidataId = cleanQid(
    result.extratags?.wikidata ?? result.wikidata,
  );

  const addresstype = result.addresstype ?? result.type ?? "";
  const category = result.category ?? "";

  if (addresstype === "country") {
    return meta
      ? countryToCandidate(meta)
      : buildCandidate({
          type: "country",
          name: result.name ?? address.country ?? countryCode,
          countryCode,
          countryName: address.country,
          lat,
          lng,
        });
  }

  // Estados, provincias y regiones no encajan en país/ciudad/lugar del MVP.
  if (
    category === "boundary" &&
    ["state", "province", "region", "county", "department", "macroregion"].includes(
      addresstype,
    )
  ) {
    return null;
  }

  const name = (
    result.name ||
    result.display_name?.split(",")[0] ||
    address.city ||
    address.town ||
    address.village ||
    ""
  ).trim();

  if (!name) return null;

  const isCity =
    CITY_VALUES.has(addresstype) ||
    (category === "place" && CITY_VALUES.has(result.type ?? "")) ||
    (Boolean(address.city || address.town || address.village) &&
      (category === "boundary" || category === "place"));

  const type: PlaceType = isCity ? "city" : "point";

  return buildCandidate({
    type,
    name,
    countryCode,
    countryName: address.country ?? meta?.name,
    lat,
    lng,
    wikidataId,
  });
}

async function searchNominatim(query: string): Promise<PlaceCandidate[]> {
  const params = new URLSearchParams({
    format: "jsonv2",
    q: query,
    limit: "6",
    "accept-language": "es",
    addressdetails: "1",
    extratags: "1",
  });

  const data = await fetchNominatim<NominatimResult[]>(
    `https://nominatim.openstreetmap.org/search?${params.toString()}`,
  );

  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .map(parseNominatimResult)
    .filter((candidate): candidate is PlaceCandidate => candidate !== null);
}

// ── Deduplicado y agrupado ──────────────────────────────────────────────────

function dedupeCandidates(candidates: PlaceCandidate[]): PlaceCandidate[] {
  const seen = new Set<string>();
  const result: PlaceCandidate[] = [];

  for (const candidate of candidates) {
    const key =
      candidate.type === "point"
        ? `${candidate.type}:${candidate.id}`
        : `${candidate.type}:${candidate.name.toLocaleLowerCase("es")}:${candidate.countryCode}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(candidate);
  }

  return result;
}

export async function searchPlaces(query: string): Promise<PlaceCandidate[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const localCountries = searchCountries(trimmed, 3).map(countryToCandidate);
  const photon = await searchPhoton(trimmed);

  let fallback: PlaceCandidate[] = [];
  // Si Photon no devuelve ningún resultado cuyo nombre coincida con la
  // consulta (p. ej. exónimos en español como «Kioto», «Nueva York» o
  // «Torre Eiffel»), se completa con Nominatim respetando su límite de
  // peticiones. Solo con consultas de 4+ caracteres para no lanzar
  // peticiones en cada pulsación mientras se escribe.
  const needsFallback =
    localCountries.length === 0 &&
    photon.countries.length === 0 &&
    !photon.hasCloseMajorCity &&
    trimmed.length >= 4;

  if (needsFallback) {
    fallback = await searchNominatim(trimmed);
  }

  const fallbackCountries = fallback.filter((c) => c.type === "country");
  const fallbackCities = fallback.filter((c) => c.type === "city");
  const fallbackPoints = fallback.filter((c) => c.type === "point");

  const countries = dedupeCandidates([
    ...localCountries,
    ...photon.countries,
    ...fallbackCountries,
  ]).slice(0, 4);

  const countryCodes = new Set(countries.map((c) => c.countryCode));

  const cities = dedupeCandidates([
    ...fallbackCities,
    ...photon.cities,
  ])
    .filter((c) => !countryCodes.has(c.countryCode) || c.type !== "country")
    .slice(0, 5);

  const points = dedupeCandidates([
    ...fallbackPoints,
    ...photon.points,
  ]).slice(0, 5);

  return [...countries, ...cities, ...points];
}

export async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<PlaceCandidate | null> {
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return null;
  }

  const params = new URLSearchParams({
    format: "jsonv2",
    lat: lat.toFixed(6),
    lon: lng.toFixed(6),
    zoom: "10",
    "accept-language": "es",
    addressdetails: "1",
    extratags: "1",
  });

  const result = await fetchNominatim<NominatimResult | { error?: string }>(
    `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
  );

  if (!result || !("lat" in result) || !result.lat) {
    return null;
  }

  const candidate = parseNominatimResult(result);
  if (candidate) {
    return candidate;
  }

  // Fallback mínimo si la respuesta no encaja en las categorías esperadas.
  const address = result.address ?? {};
  const countryCode = normalizeIso2(address.country_code);
  const name = result.name || result.display_name?.split(",")[0];
  if (!countryCode || !name) {
    return null;
  }

  const meta = getCountryMeta(countryCode);
  return buildCandidate({
    type:
      result.category === "boundary" || result.category === "place"
        ? "city"
        : "point",
    name,
    countryCode,
    countryName: address.country ?? meta?.name,
    lat: Number(result.lat),
    lng: Number(result.lon),
    wikidataId: cleanQid(result.extratags?.wikidata ?? result.wikidata),
  });
}
