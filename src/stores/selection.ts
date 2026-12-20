import { create } from "zustand";

import type { PlaceCandidate } from "@/types/place";

export type FlyToTarget = {
  lng: number;
  lat: number;
  zoom: number;
  /** Cambia en cada petición para relanzar el `flyTo` aunque sea el mismo sitio. */
  nonce: number;
};

export type PendingPoint = {
  lat: number;
  lng: number;
};

type SelectionState = {
  selected: PlaceCandidate | null;
  pendingPoint: PendingPoint | null;
  flyToTarget: FlyToTarget | null;
  select: (place: PlaceCandidate) => void;
  startPending: (point: PendingPoint) => void;
  clearPending: () => void;
  flyTo: (lng: number, lat: number, zoom?: number) => void;
  clear: () => void;
};

export const useSelectionStore = create<SelectionState>((set) => ({
  selected: null,
  pendingPoint: null,
  flyToTarget: null,
  select: (place) => set({ selected: place, pendingPoint: null }),
  startPending: (point) => set({ selected: null, pendingPoint: point }),
  clearPending: () => set({ pendingPoint: null }),
  flyTo: (lng, lat, zoom = 7) =>
    set({
      flyToTarget: { lng, lat, zoom, nonce: Date.now() + Math.random() },
    }),
  clear: () => set({ selected: null, pendingPoint: null }),
}));
