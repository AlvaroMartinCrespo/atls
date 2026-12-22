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
  const visitedOutline = [...new Set([...visited, ...withCities])];
  const plannedOutline = [...new Set([...planned, ...plannedWithCities])];

  return (
    <Source
      id="countries"
      type="geojson"
      data="/data/countries.geojson?v=2"
      promoteId="iso2"
    >
      {/*
        Las capas de relleno se insertan antes de `boundary-country` para que
        fronteras, carreteras y, sobre todo, etiquetas y nombres de ciudades
        queden siempre por encima del coloreado/rayado.
      */}
      <Layer
        id="countries-hit"
        type="fill"
        beforeId="boundary-country"
        paint={{
          "fill-color": "#000000",
          "fill-opacity": 0.001,
        }}
      />
      <Layer
        id="countries-planned-fill"
        type="fill"
        beforeId="boundary-country"
        filter={["in", ["get", "iso2"], ["literal", planned]]}
        paint={{
          "fill-color": "#7d9bb0",
          "fill-opacity": [
            "interpolate",
            ["linear"],
            ["zoom"],
            1,
            0.8,
            4,
            0.8,
            6,
            0.35,
            8,
            0.1,
          ],
        }}
      />
      <Layer
        id="countries-planned-hatch"
        type="fill"
        beforeId="boundary-country"
        filter={["in", ["get", "iso2"], ["literal", plannedWithCities]]}
        paint={{
          "fill-pattern": "hatch-planned",
          "fill-opacity": [
            "interpolate",
            ["linear"],
            ["zoom"],
            1,
            0.9,
            4.5,
            0.9,
            6,
            0.25,
            7.5,
            0,
          ],
        }}
      />
      <Layer
        id="countries-hatch"
        type="fill"
        beforeId="boundary-country"
        filter={[
          "all",
          ["in", ["get", "iso2"], ["literal", withCities]],
          ["!", ["in", ["get", "iso2"], ["literal", visited]]],
        ]}
        paint={{
          "fill-pattern": "hatch",
          "fill-opacity": [
            "interpolate",
            ["linear"],
            ["zoom"],
            1,
            0.9,
            4.5,
            0.9,
            6,
            0.25,
            7.5,
            0,
          ],
        }}
      />
      <Layer
        id="countries-fill"
        type="fill"
        beforeId="boundary-country"
        filter={["in", ["get", "iso2"], ["literal", visited]]}
        paint={{
          "fill-color": "#c8a27a",
          "fill-opacity": [
            "interpolate",
            ["linear"],
            ["zoom"],
            1,
            0.82,
            4,
            0.82,
            6,
            0.35,
            8,
            0.1,
          ],
        }}
      />
      {/*
        Al acercarse a ciudades el relleno/rayado se desvanece y queda un
        contorno del color del estado, para que se lean bien calles, nombres
        y marcadores sin perder la referencia del país visitado o previsto.
      */}
      <Layer
        id="countries-outline-planned"
        type="line"
        beforeId="boundary-country"
        filter={["in", ["get", "iso2"], ["literal", plannedOutline]]}
        paint={{
          "line-color": "#7d9bb0",
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            1,
            0.5,
            4,
            0.9,
            8,
            1.6,
          ],
          "line-opacity": 0.85,
        }}
      />
      <Layer
        id="countries-outline-visited"
        type="line"
        beforeId="boundary-country"
        filter={["in", ["get", "iso2"], ["literal", visitedOutline]]}
        paint={{
          "line-color": "#c8a27a",
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            1,
            0.5,
            4,
            0.9,
            8,
            1.6,
          ],
          "line-opacity": 0.85,
        }}
      />
      <Layer
        id="countries-selected"
        type="line"
        beforeId="boundary-country"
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
