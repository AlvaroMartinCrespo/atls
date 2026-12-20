"use client";

import { Layer, Source } from "react-map-gl/maplibre";

type VisitedLayersProps = Readonly<{
  visitedCountryCodes: Set<string>;
  countriesWithCities: Set<string>;
  selectedCountryCode: string | null;
}>;

/**
 * Países visitados (relleno kraft), países con solo ciudades (rayado diagonal)
 * y contorno del país seleccionado. La capa `countries-hit` es invisible y
 * sirve para clics y hover sobre cualquier país.
 */
export function VisitedLayers({
  visitedCountryCodes,
  countriesWithCities,
  selectedCountryCode,
}: VisitedLayersProps) {
  const visited = [...visitedCountryCodes];
  const withCities = [...countriesWithCities].filter(
    (code) => !visitedCountryCodes.has(code),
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
