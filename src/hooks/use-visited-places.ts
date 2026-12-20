"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "@/hooks/use-auth";
import {
  markVisited,
  subscribePlaces,
  unmarkVisited,
  updatePlace,
} from "@/lib/firebase/places";
import type { PlaceCandidate, VisitedPlace } from "@/types/place";
import { candidateToPlace } from "@/types/place";

export type VisitedPlacesState = {
  places: VisitedPlace[];
  loading: boolean;
  error: string | null;
  /** Países marcados directamente como visitados. */
  visitedCountryCodes: Set<string>;
  /** Países con ciudades/puntos visitados (aunque el país no esté marcado). */
  countriesWithCities: Set<string>;
  isVisited: (id: string) => boolean;
  getPlace: (id: string) => VisitedPlace | undefined;
  toggle: (place: PlaceCandidate) => Promise<void>;
  updateDetails: (place: VisitedPlace) => Promise<void>;
};

export function useVisitedPlaces(): VisitedPlacesState {
  const { user } = useAuth();
  const uid = user?.uid ?? null;

  const [places, setPlaces] = useState<VisitedPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!uid) {
      const timeout = window.setTimeout(() => {
        setPlaces([]);
        setLoading(false);
      }, 0);
      return () => window.clearTimeout(timeout);
    }

    let active = true;
    const unsubscribe = subscribePlaces(
      uid,
      (next) => {
        if (!active) return;
        setPlaces(next);
        setLoading(false);
        setError(null);
      },
      (caught) => {
        if (!active) return;
        setLoading(false);
        setError(
          caught.message ||
            "No se pudieron cargar tus lugares. Comprueba tu conexión.",
        );
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [uid]);

  const visitedCountryCodes = useMemo(() => {
    return new Set(
      places
        .filter((place) => place.type === "country")
        .map((place) => place.countryCode),
    );
  }, [places]);

  const countriesWithCities = useMemo(() => {
    return new Set(
      places
        .filter((place) => place.type !== "country")
        .map((place) => place.countryCode),
    );
  }, [places]);

  const visitedIds = useMemo(
    () => new Set(places.map((place) => place.id)),
    [places],
  );

  const isVisited = useCallback(
    (id: string) => visitedIds.has(id),
    [visitedIds],
  );

  const getPlace = useCallback(
    (id: string) => places.find((place) => place.id === id),
    [places],
  );

  const toggle = useCallback(
    async (candidate: PlaceCandidate) => {
      if (!uid) {
        return;
      }

      const existing = places.find((place) => place.id === candidate.id);

      if (existing) {
        // Actualización optimista: quitar del mapa de inmediato.
        setPlaces((previous) =>
          previous.filter((place) => place.id !== candidate.id),
        );

        try {
          await unmarkVisited(uid, candidate.id);
        } catch (caught) {
          setPlaces((previous) => [...previous, existing]);
          throw caught;
        }
        return;
      }

      const newPlace = candidateToPlace(candidate);

      setPlaces((previous) => [...previous, newPlace]);

      try {
        await markVisited(uid, newPlace);
      } catch (caught) {
        setPlaces((previous) =>
          previous.filter((place) => place.id !== candidate.id),
        );
        throw caught;
      }
    },
    [places, uid],
  );

  const updateDetails = useCallback(
    async (place: VisitedPlace) => {
      if (!uid) {
        return;
      }

      const previous = places.find((item) => item.id === place.id);
      if (!previous) {
        return;
      }

      setPlaces((current) =>
        current.map((item) => (item.id === place.id ? place : item)),
      );

      try {
        await updatePlace(uid, place);
      } catch (caught) {
        setPlaces((current) =>
          current.map((item) => (item.id === place.id ? previous : item)),
        );
        throw caught;
      }
    },
    [places, uid],
  );

  return {
    places,
    loading,
    error,
    visitedCountryCodes,
    countriesWithCities,
    isVisited,
    getPlace,
    toggle,
    updateDetails,
  };
}
