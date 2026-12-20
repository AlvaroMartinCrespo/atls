import "server-only";

import { getCountryMeta } from "@/lib/geo/countries";
import type { Photo } from "@/types/api";
import type { PlaceType } from "@/types/place";

import {
  getCommonsPhotosByCategory,
  getCommonsPhotosByCoords,
  getCommonsPhotosByFileNames,
  type PhotoEntry,
} from "./commons";
import { getWikipediaMediaEntries } from "./wikipedia";
import {
  getCountryHeritageEntries,
  getWikidataPlaceProps,
  type WikidataPlaceProps,
} from "./wikidata";

export type PhotosRequest = {
  type: PlaceType;
  name?: string;
  lat?: number;
  lng?: number;
  wikidataId?: string;
  countryCode?: string;
  countryQid?: string;
};

function mergePhotos(...groups: Photo[][]): Photo[] {
  const seen = new Set<string>();
  const result: Photo[] = [];

  for (const group of groups) {
    for (const photo of group) {
      const key = photo.fileName.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(photo);
    }
  }

  return result;
}

async function safely<T>(task: Promise<T>, fallback: T): Promise<T> {
  try {
    return await task;
  } catch (error) {
    console.error("[photos/service] Error parcial:", error);
    return fallback;
  }
}

async function getCountryPhotos(request: PhotosRequest): Promise<Photo[]> {
  const meta = getCountryMeta(request.countryCode);
  const qid =
    request.countryQid && /^Q\d+$/.test(request.countryQid)
      ? request.countryQid
      : meta?.qid;

  if (!qid || !/^Q\d+$/.test(qid)) {
    return [];
  }

  const pageTitle = request.name?.trim() || meta?.name || "";

  // Ruta rápida: imagen P18 + imágenes de la página de Wikipedia en paralelo;
  // después un único lote a Commons para obtener autoría y licencia.
  const [props, pageEntries] = await Promise.all([
    safely(getWikidataPlaceProps(qid), {} as WikidataPlaceProps),
    getWikipediaMediaEntries(pageTitle, 24),
  ]);

  const primaryEntries: PhotoEntry[] = [];
  if (props.p18) {
    primaryEntries.push({ fileName: props.p18, title: request.name ?? meta?.name });
  }
  primaryEntries.push(...pageEntries);

  const primary = primaryEntries.length
    ? await safely(getCommonsPhotosByFileNames(primaryEntries, 12), [])
    : [];

  if (primary.length >= 6) {
    return primary;
  }

  // Respaldo: categoría de Commons (rápida) y, si aún falta, patrimonio UNESCO.
  const categoryPhotos = props.p373
    ? await safely(getCommonsPhotosByCategory(props.p373, 8), [])
    : [];

  const withCategory = mergePhotos(primary, categoryPhotos);
  if (withCategory.length >= 6) {
    return withCategory.slice(0, 12);
  }

  const heritageEntries = await safely(getCountryHeritageEntries(qid, 12), []);
  const heritagePhotos = heritageEntries.length
    ? await safely(getCommonsPhotosByFileNames(heritageEntries, 12), [])
    : [];

  return mergePhotos(withCategory, heritagePhotos).slice(0, 12);
}

async function getPlacePhotos(request: PhotosRequest): Promise<Photo[]> {
  const qid =
    request.wikidataId && /^Q\d+$/.test(request.wikidataId)
      ? request.wikidataId
      : undefined;
  const pageTitle = request.name?.trim() ?? "";

  // Ruta rápida: P18/P373 y la página de Wikipedia se consultan en paralelo.
  const [props, pageEntries] = await Promise.all([
    qid
      ? safely(getWikidataPlaceProps(qid), {} as WikidataPlaceProps)
      : Promise.resolve({} as WikidataPlaceProps),
    getWikipediaMediaEntries(pageTitle, 24),
  ]);

  const primaryEntries: PhotoEntry[] = [];
  if (props.p18) {
    primaryEntries.push({ fileName: props.p18, title: request.name });
  }
  primaryEntries.push(...pageEntries);

  const primary = primaryEntries.length
    ? await safely(getCommonsPhotosByFileNames(primaryEntries, 12), [])
    : [];

  if (primary.length >= 8) {
    return primary.slice(0, 12);
  }

  // Complemento rápido: categoría de Commons y geosearch cerca del punto.
  const [categoryPhotos, geoPhotos] = await Promise.all([
    props.p373
      ? safely(getCommonsPhotosByCategory(props.p373, 20), [])
      : Promise.resolve([]),
    typeof request.lat === "number" && typeof request.lng === "number"
      ? safely(
          getCommonsPhotosByCoords(
            request.lat,
            request.lng,
            request.type === "point" ? 3000 : 5000,
            20,
          ),
          [],
        )
      : Promise.resolve([]),
  ]);

  return mergePhotos(primary, categoryPhotos, geoPhotos).slice(0, 12);
}

export async function getPhotosForPlace(request: PhotosRequest): Promise<Photo[]> {
  if (request.type === "country") {
    return getCountryPhotos(request);
  }

  return getPlacePhotos(request);
}
