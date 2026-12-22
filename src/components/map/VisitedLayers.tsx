"use client";

import { Layer, Source } from "react-map-gl/maplibre";

type VisitedLayersProps = Readonly<{
  visitedCountryCodes: Set<string>;
  countriesWithCities: Set<string>;
  plannedCountryCodes: Set<string>;
  plannedCountriesWithCities: Set<string>;
  selectedCountryCode: string | null;
}>;

/**
 * Países visitados (relleno kraft), países con solo ciudades (rayado diagonal),
 * países previstos (relleno azul) y contorno del país seleccionado. La capa
 * `countries-hit` es invisible y sirve para clics y hover sobre cualquier país.
 */
export function VisitedLayers({
  visitedCountryCodes,
  countriesWithCities,
  plannedCountryCodes,
  plannedCountriesWithCities,
  selectedCountryCode,
}: VisitedLayersProps) {
  const visited = [...visitedCountryCodes];
  const withCities = [...countriesWithCities].filter(
    (code) => !visitedCountryCodes.has(code),
  );
  // Si un país ya está visitado (entero o por ciudades), manda el color de
  // visitado. Los previstos con ciudades no tiñen el país: sus marcadores ya
  // aparecen en azul.
  const planned = [...plannedCountryCodes].filter(
    (code) =>
      !visitedCountryCodes.has(code) && !countriesWithCities.has(code),
  );
  const plannedWithCities = [...plannedCountriesWithCities].filter(
    (code) =>
      !visitedCountryCodes.has(code) &&
      !countriesWithCities.has(code) &&
      !plannedCountryCodes.has(code),
  );

  return (
    <Source
      id="countries"
      type="geojson"
      data="/data/countries.geojson"
      promoteId="iso2"
    >
      <Layer
        id="countries-hit"
        type="fill"
        paint={{
          "fill-color": "#000000",
          "fill-opacity": 0.001,
        }}
      />
      <Layer
        id="countries-planned-fill"
        type="fill"
        filter={["in", ["get", "iso2"], ["literal", planned]]}
        paint={{
          "fill-color": "#7d9bb0",
          "fill-opacity": 0.8,
        }}
      />
      <Layer
        id="countries-planned-hatch"
        type="fill"
        filter={["in", ["get", "iso2"], ["literal", plannedWithCities]]}
        paint={{
          "fill-pattern": "hatch-planned",
          "fill-opacity": 0.9,
        }}
      />
      <Layer
        id="countries-hatch"
        type="fill"
        filter={[
          "all",
          ["in", ["get", "iso2"], ["literal", withCities]],
          ["!", ["in", ["get", "iso2"], ["literal", visited]]],
        ]}
        paint={{
          "fill-pattern": "hatch",
          "fill-opacity": 0.9,
        }}
      />
      <Layer
        id="countries-fill"
        type="fill"
        filter={["in", ["get", "iso2"], ["literal", visited]]}
        paint={{
          "fill-color": "#c8a27a",
          "fill-opacity": 0.85,
        }}
      />
      <Layer
        id="countries-selected"
        type="line"
        filter={[
          "all",
          ["==", ["get", "iso2"], selectedCountryCode ?? "__none__"],
        ]}
        paint={{
          "line-color": "#e8dcc8",
          "line-width": 1.5,
          "line-opacity": 0.95,
        }}
      />
    </Source>
  );
}
