"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "@/hooks/use-auth";
import {
  markVisited,
  subscribePlaces,
  unmarkVisited,
  updatePlace,
} from "@/lib/firebase/places";
import type { PlaceCandidate, PlaceStatus, VisitedPlace } from "@/types/place";
import { candidateToPlace } from "@/types/place";

export type VisitedPlacesState = {
  /** Lugares ya visitados. */
  places: VisitedPlace[];
  /** Lugares marcados como previstos. */
  plannedPlaces: VisitedPlace[];
  loading: boolean;
  error: string | null;
  /** Países marcados directamente como visitados. */
  visitedCountryCodes: Set<string>;
  /** Países con ciudades/puntos visitados (aunque el país no esté marcado). */
  countriesWithCities: Set<string>;
  /** Países marcados directamente como previstos. */
  plannedCountryCodes: Set<string>;
  /** Países con ciudades/puntos previstos. */
  plannedCountriesWithCities: Set<string>;
  isVisited: (id: string) => boolean;
  isPlanned: (id: string) => boolean;
  getPlace: (id: string) => VisitedPlace | undefined;
  getPlannedPlace: (id: string) => VisitedPlace | undefined;
  toggle: (place: PlaceCandidate) => Promise<void>;
  togglePlanned: (place: PlaceCandidate) => Promise<void>;
  updateDetails: (place: VisitedPlace) => Promise<void>;
};

export function useVisitedPlaces(): VisitedPlacesState {
  const { user } = useAuth();
  const uid = user?.uid ?? null;

  const [allPlaces, setAllPlaces] = useState<VisitedPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!uid) {
      const timeout = window.setTimeout(() => {
        setAllPlaces([]);
        setLoading(false);
      }, 0);
      return () => window.clearTimeout(timeout);
    }

    let active = true;
    const unsubscribe = subscribePlaces(
      uid,
      (next) => {
        if (!active) return;
        setAllPlaces(next);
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

  const places = useMemo(
    () => allPlaces.filter((place) => place.status === "visited"),
    [allPlaces],
  );

  const plannedPlaces = useMemo(
    () => allPlaces.filter((place) => place.status === "planned"),
    [allPlaces],
  );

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

  const plannedCountryCodes = useMemo(() => {
    return new Set(
      plannedPlaces
        .filter((place) => place.type === "country")
        .map((place) => place.countryCode),
    );
  }, [plannedPlaces]);

  const plannedCountriesWithCities = useMemo(() => {
    return new Set(
      plannedPlaces
        .filter((place) => place.type !== "country")
        .map((place) => place.countryCode),
    );
  }, [plannedPlaces]);

  const visitedIds = useMemo(
    () => new Set(places.map((place) => place.id)),
    [places],
  );

  const plannedIds = useMemo(
    () => new Set(plannedPlaces.map((place) => place.id)),
    [plannedPlaces],
  );

  const isVisited = useCallback(
    (id: string) => visitedIds.has(id),
    [visitedIds],
  );

  const isPlanned = useCallback(
    (id: string) => plannedIds.has(id),
    [plannedIds],
  );

  const getPlace = useCallback(
    (id: string) => places.find((place) => place.id === id),
    [places],
  );

  const getPlannedPlace = useCallback(
    (id: string) => plannedPlaces.find((place) => place.id === id),
    [plannedPlaces],
  );

  const setStatus = useCallback(
    async (
      candidate: PlaceCandidate,
      targetStatus: PlaceStatus,
      removingExistingStatus: PlaceStatus,
    ) => {
      if (!uid) {
        return;
      }

      const existing = allPlaces.find((place) => place.id === candidate.id);

      if (existing?.status === removingExistingStatus) {
        // Actualización optimista: quitar del mapa de inmediato.
        setAllPlaces((previous) =>
          previous.filter((place) => place.id !== candidate.id),
        );

        try {
          await unmarkVisited(uid, candidate.id);
        } catch (caught) {
          setAllPlaces((previous) => [...previous, existing]);
          throw caught;
        }
        return;
      }

      if (existing) {
        const updated: VisitedPlace = { ...existing, status: targetStatus };
        setAllPlaces((previous) =>
          previous.map((place) =>
            place.id === candidate.id ? updated : place,
          ),
        );

        try {
          await updatePlace(uid, updated);
        } catch (caught) {
          setAllPlaces((previous) =>
            previous.map((place) =>
              place.id === candidate.id ? existing : place,
            ),
          );
          throw caught;
        }
        return;
      }

      const newPlace = candidateToPlace(candidate, targetStatus);

      setAllPlaces((previous) => [...previous, newPlace]);

      try {
        await markVisited(uid, newPlace);
      } catch (caught) {
        setAllPlaces((previous) =>
          previous.filter((place) => place.id !== candidate.id),
        );
        throw caught;
      }
    },
    [allPlaces, uid],
  );

  const toggle = useCallback(
    (candidate: PlaceCandidate) =>
      setStatus(candidate, "visited", "visited"),
    [setStatus],
  );

  const togglePlanned = useCallback(
    (candidate: PlaceCandidate) =>
      setStatus(candidate, "planned", "planned"),
    [setStatus],
  );

  const updateDetails = useCallback(
    async (place: VisitedPlace) => {
      if (!uid) {
        return;
      }

      const previous = allPlaces.find((item) => item.id === place.id);
      if (!previous) {
        return;
      }

      setAllPlaces((current) =>
        current.map((item) => (item.id === place.id ? place : item)),
      );

      try {
        await updatePlace(uid, place);
      } catch (caught) {
        setAllPlaces((current) =>
          current.map((item) => (item.id === place.id ? previous : item)),
        );
        throw caught;
      }
    },
    [allPlaces, uid],
  );

  return {
    places,
    plannedPlaces,
    loading,
    error,
    visitedCountryCodes,
    countriesWithCities,
    plannedCountryCodes,
    plannedCountriesWithCities,
    isVisited,
    isPlanned,
    getPlace,
    getPlannedPlace,
    toggle,
    togglePlanned,
    updateDetails,
  };
}
