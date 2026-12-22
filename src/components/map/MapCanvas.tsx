"use client";

import dynamic from "next/dynamic";

import type { VisitedPlace } from "@/types/place";

const WorldMap = dynamic(() => import("@/components/map/WorldMap"), {
  ssr: false,
  loading: () => <MapLoading />,
});

function MapLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-tinta"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(58,51,43,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(58,51,43,0.6) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />
      <span className="relative z-10 border border-linea bg-tinta-2 px-3 py-1.5 font-mono text-[11px] tracking-[0.16em] text-arena uppercase">
        Trazando el mapa…
      </span>
    </div>
  );
}

type MapCanvasProps = Readonly<{
  places: VisitedPlace[];
  plannedPlaces: VisitedPlace[];
  visitedCountryCodes: Set<string>;
  countriesWithCities: Set<string>;
  plannedCountryCodes: Set<string>;
  plannedCountriesWithCities: Set<string>;
}>;

/** Carga el mapa solo en cliente (WebGL) con un fondo de retícula mientras tanto. */
export function MapCanvas({
  places,
  plannedPlaces,
  visitedCountryCodes,
  countriesWithCities,
  plannedCountryCodes,
  plannedCountriesWithCities,
}: MapCanvasProps) {
  return (
    <WorldMap
      places={places}
      plannedPlaces={plannedPlaces}
      visitedCountryCodes={visitedCountryCodes}
      countriesWithCities={countriesWithCities}
      plannedCountryCodes={plannedCountryCodes}
      plannedCountriesWithCities={plannedCountriesWithCities}
    />
  );
}
