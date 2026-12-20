import type { PlaceCandidate } from "./place";

export type GeocodeSearchResponse = {
  results: PlaceCandidate[];
};

export type GeocodeReverseResponse = {
  place: PlaceCandidate | null;
};

export type Photo = {
  id: string;
  fileName: string;
  title: string;
  url: string;
  width: number;
  height: number;
  author: string;
  license: string;
  licenseUrl?: string;
  descriptionUrl: string;
};

export type PhotosResponse = {
  photos: Photo[];
  error?: string;
};
