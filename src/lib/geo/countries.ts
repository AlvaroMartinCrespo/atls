import type { PlaceCandidate } from "@/types/place";
import { createCandidate } from "@/types/place";

import { COUNTRY_META } from "./country-data";

export type CountryMeta = (typeof COUNTRY_META)[string] & { iso2: string };

/** Número de países de referencia usado para el porcentaje del mundo. */
export const COUNTRY_COUNT = 195;

/** Normaliza texto para búsquedas: minúsculas y sin diacríticos. */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function normalizeIso2(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  const iso2 = value.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(iso2) ? iso2 : "";
}

export function getCountryMeta(iso2: string | null | undefined): CountryMeta | null {
  const code = normalizeIso2(iso2);
  if (!code) {
    return null;
  }

  const meta = COUNTRY_META[code];
  return meta ? { ...meta, iso2: code } : null;
}

/** Busca países por nombre en español/inglés o código ISO. */
export function searchCountries(query: string, limit = 5): CountryMeta[] {
  const needle = normalizeText(query);
  if (needle.length < 2) {
    return [];
  }

  const ranked: { meta: CountryMeta; score: number }[] = [];

  for (const [iso2, meta] of Object.entries(COUNTRY_META)) {
    const name = normalizeText(meta.name);
    const nameEn = normalizeText(meta.nameEn);
    const code = iso2.toLowerCase();

    let score = 0;
    if (name === needle || nameEn === needle || code === needle) {
      score = 100;
    } else if (name.startsWith(needle) || nameEn.startsWith(needle)) {
      score = 80;
    } else if (name.includes(needle) || nameEn.includes(needle)) {
      score = 50;
    } else if (code.startsWith(needle)) {
      score = 30;
    }

    if (score > 0) {
      ranked.push({ meta: { ...meta, iso2 }, score });
    }
  }

  ranked.sort(
    (a, b) => b.score - a.score || a.meta.name.localeCompare(b.meta.name, "es"),
  );

  return ranked.slice(0, limit).map((item) => item.meta);
}

export function countryToCandidate(meta: CountryMeta): PlaceCandidate {
  return createCandidate({
    type: "country",
    name: meta.name,
    countryCode: meta.iso2,
    countryName: meta.name,
    lat: meta.lat,
    lng: meta.lng,
    wikidataId: meta.qid || undefined,
  });
}

/** "35.01°N 135.77°E" */
export function formatCoordinates(lat: number, lng: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lng >= 0 ? "E" : "O";
  return `${Math.abs(lat).toFixed(2)}°${ns} ${Math.abs(lng).toFixed(2)}°${ew}`;
}

/** "35.0116, 135.7681" — anotación de campo para el mapa. */
export function formatCoordinatesMono(lat: number, lng: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lng >= 0 ? "E" : "O";
  return `${Math.abs(lat).toFixed(4)}°${ns} · ${Math.abs(lng).toFixed(4)}°${ew}`;
}

export function percentageOfWorld(visitedCountries: number): number {
  return Math.round((visitedCountries / COUNTRY_COUNT) * 100);
}
