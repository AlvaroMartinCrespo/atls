export type PlaceType = "country" | "city" | "point";

export const PLACE_TYPES: readonly PlaceType[] = ["country", "city", "point"];

export const PLACE_TYPE_LABEL: Record<PlaceType, string> = {
  country: "País",
  city: "Ciudad",
  point: "Lugar",
};

export const PLACE_TYPE_LABEL_PLURAL: Record<PlaceType, string> = {
  country: "Países",
  city: "Ciudades",
  point: "Lugares",
};

/** Un lugar puede estar ya visitado o pendiente de visitar. */
export type PlaceStatus = "visited" | "planned";

export const PLACE_STATUS_LABEL: Record<PlaceStatus, string> = {
  visited: "Visitado",
  planned: "Previsto",
};

/** Documento guardado en `users/{uid}/places/{placeId}`. */
export interface VisitedPlace {
  /** Identificador determinista (ver `makePlaceId`). */
  id: string;
  type: PlaceType;
  name: string;
  /** Código ISO 3166-1 alpha-2 en mayúsculas: "JP". */
  countryCode: string;
  countryName: string;
  lat: number;
  lng: number;
  /** `visited` es el valor de los documentos antiguos sin este campo. */
  status: PlaceStatus;
  /** QID de Wikidata ("Q34600"), útil para fotos. */
  wikidataId?: string;
  /** Fecha ISO 8601 (YYYY-MM-DD) de la visita, opcional. */
  visitedAt?: string;
  note?: string;
  createdAt: number;
}

/** Lugar seleccionado en el mapa/buscador antes o después de guardarlo. */
export interface PlaceCandidate {
  id: string;
  type: PlaceType;
  name: string;
  countryCode: string;
  countryName: string;
  lat: number;
  lng: number;
  wikidataId?: string;
}

/**
 * ID determinista para evitar duplicados:
 * - País: `country:JP`
 * - Ciudad/punto con Wikidata: `city:Q34600`
 * - Punto libre sin Wikidata: `point:35.012_135.768`
 */
export function makePlaceId(
  input: Pick<PlaceCandidate, "type" | "countryCode" | "wikidataId" | "lat" | "lng">,
): string {
  if (input.type === "country") {
    return `country:${input.countryCode.toUpperCase()}`;
  }

  if (input.type === "city" && input.wikidataId) {
    return `city:${input.wikidataId}`;
  }

  return `point:${input.lat.toFixed(3)}_${input.lng.toFixed(3)}`;
}

/** Construye un candidato completo recalculando su ID determinista. */
export function createCandidate(
  input: Omit<PlaceCandidate, "id"> & { id?: string },
): PlaceCandidate {
  return {
    ...input,
    countryCode: input.countryCode.toUpperCase(),
    id: input.id ?? makePlaceId(input),
  };
}

export function candidateToPlace(
  candidate: PlaceCandidate,
  status: PlaceStatus = "visited",
): VisitedPlace {
  return { ...candidate, status, createdAt: Date.now() };
}
