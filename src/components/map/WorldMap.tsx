"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import { setWorkerUrl } from "maplibre-gl";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MapGl, {
  Layer,
  Marker,
  NavigationControl,
  Source,
  useControl,
  type MapLayerMouseEvent,
  type MapRef,
} from "react-map-gl/maplibre";
import type { IControl, Map as MaplibreMap } from "maplibre-gl";
import type { FeatureCollection, LineString, Point } from "geojson";

import { MapCorners } from "@/components/map/MapCorners";
import { mapStyle } from "@/components/map/map-style";
import { VisitedLayers } from "@/components/map/VisitedLayers";
import {
  countryToCandidate,
  formatCoordinatesMono,
  getCountryMeta,
} from "@/lib/geo/countries";
import { useSelectionStore } from "@/stores/selection";
import type { GeocodeReverseResponse } from "@/types/api";
import type { PlaceCandidate, VisitedPlace } from "@/types/place";
import { createCandidate } from "@/types/place";

// MapLibre 6 resuelve su worker con `import.meta.url`; con Turbopack hay que
// servir el worker desde /public y apuntarlo explícitamente.
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

type WorldMapProps = Readonly<{
  places: VisitedPlace[];
  plannedPlaces: VisitedPlace[];
  visitedCountryCodes: Set<string>;
  countriesWithCities: Set<string>;
  plannedCountryCodes: Set<string>;
  plannedCountriesWithCities: Set<string>;
}>;

/** Retícula de meridianos y paralelos cada 30°. */
function buildGrid(): FeatureCollection<LineString> {
  const features: { type: "Feature"; properties: Record<string, never>; geometry: LineString }[] = [];

  for (let lat = -60; lat <= 60; lat += 30) {
    const coordinates: [number, number][] = [];
    for (let lng = -180; lng <= 180; lng += 10) {
      coordinates.push([lng, lat]);
    }
    features.push({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates },
    });
  }

  for (let lng = -180; lng < 180; lng += 30) {
    const coordinates: [number, number][] = [];
    for (let lat = -80; lat <= 80; lat += 10) {
      coordinates.push([lng, lat]);
    }
    features.push({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates },
    });
  }

  return { type: "FeatureCollection", features };
}

const GRID_DATA = buildGrid();
const MARKER_LIMIT = 150;

function placeToCandidate(place: VisitedPlace): PlaceCandidate {
  return createCandidate({
    type: place.type,
    name: place.name,
    countryCode: place.countryCode,
    countryName: place.countryName,
    lat: place.lat,
    lng: place.lng,
    wikidataId: place.wikidataId,
  });
}

function addHatchPattern(
  map: MaplibreMap,
  id: string,
  color: string,
): void {
  if (map.hasImage(id)) {
    return;
  }

  const size = 16;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  context.clearRect(0, 0, size, size);
  context.strokeStyle = color;
  context.lineWidth = 2.4;
  context.beginPath();

  for (const offset of [-size, 0, size]) {
    context.moveTo(offset, size);
    context.lineTo(offset + size, 0);
  }

  context.stroke();
  map.addImage(id, context.getImageData(0, 0, size, size), {
    pixelRatio: 2,
  });
}

type HoveredCountry = {
  name: string;
  iso2: string;
  x: number;
  y: number;
};

const RESET_VIEW_ICON = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10"></circle>
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path>
    <path d="M2 12h20"></path>
  </svg>
`;

function createResetViewControl(onClick: () => void): IControl {
  let container: HTMLDivElement | null = null;
  let button: HTMLButtonElement | null = null;
  const handleClick = () => onClick();

  return {
    onAdd() {
      container = document.createElement("div");
      container.className =
        "maplibregl-ctrl maplibregl-ctrl-group atls-reset-view-ctrl";

      button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", "Desenfocar y ver el mundo");
      button.title = "Desenfocar y ver el mundo";
      button.innerHTML = RESET_VIEW_ICON;
      button.addEventListener("click", handleClick);

      container.appendChild(button);
      return container;
    },
    onRemove() {
      button?.removeEventListener("click", handleClick);
      container?.remove();
      button = null;
      container = null;
    },
  };
}

function ResetViewControl({ onReset }: { onReset: () => void }) {
  const onResetRef = useRef(onReset);

  useEffect(() => {
    onResetRef.current = onReset;
  }, [onReset]);

  useControl(() => createResetViewControl(() => onResetRef.current()), {
    position: "bottom-right",
  });

  return null;
}

export default function WorldMap({
  places,
  plannedPlaces,
  visitedCountryCodes,
  countriesWithCities,
  plannedCountryCodes,
  plannedCountriesWithCities,
}: WorldMapProps) {
  const mapRef = useRef<MapRef | null>(null);
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(1.6);
  const [cursor, setCursor] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [hovered, setHovered] = useState<HoveredCountry | null>(null);

  const selected = useSelectionStore((state) => state.selected);
  const pendingPoint = useSelectionStore((state) => state.pendingPoint);
  const flyToTarget = useSelectionStore((state) => state.flyToTarget);
  const select = useSelectionStore((state) => state.select);
  const startPending = useSelectionStore((state) => state.startPending);
  const clearPending = useSelectionStore((state) => state.clearPending);
  const clearSelection = useSelectionStore((state) => state.clear);

  const reverseTimerRef = useRef<number | null>(null);
  const reverseAbortRef = useRef<AbortController | null>(null);
  const reverseCacheRef = useRef(new Map<string, PlaceCandidate | null>());
  const lastMoveRef = useRef(0);
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);

  const markerPlaces = useMemo(
    () =>
      [...places, ...plannedPlaces].filter(
        (place) => place.type !== "country",
      ),
    [places, plannedPlaces],
  );

  const placesById = useMemo(() => {
    const map = new Map<string, VisitedPlace>();
    for (const place of markerPlaces) {
      map.set(place.id, place);
    }
    return map;
  }, [markerPlaces]);

  const pointsGeoJson = useMemo<FeatureCollection<Point>>(
    () => ({
      type: "FeatureCollection",
      features: markerPlaces.map((place) => ({
        type: "Feature",
        properties: {
          id: place.id,
          name: place.name,
          status: place.status,
        },
        geometry: { type: "Point", coordinates: [place.lng, place.lat] },
      })),
    }),
    [markerPlaces],
  );

  useEffect(() => {
    return () => {
      if (reverseTimerRef.current !== null) {
        window.clearTimeout(reverseTimerRef.current);
      }
      reverseAbortRef.current?.abort();
    };
  }, []);

  const handleLoad = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    addHatchPattern(map, "hatch", "#8a6d4e");
    addHatchPattern(map, "hatch-planned", "#5f7f95");
    setZoom(map.getZoom());
    setReady(true);

    if (flyToTarget) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      map.flyTo({
        center: [flyToTarget.lng, flyToTarget.lat],
        zoom: flyToTarget.zoom,
        duration: reduced ? 0 : 900,
        essential: true,
      });
    }
  }, [flyToTarget]);

  useEffect(() => {
    if (!ready || !flyToTarget) return;
    const map = mapRef.current?.getMap();
    if (!map) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.flyTo({
      center: [flyToTarget.lng, flyToTarget.lat],
      zoom: flyToTarget.zoom,
      duration: reduced ? 0 : 900,
      essential: true,
    });
  }, [flyToTarget, ready]);

  const reverseGeocodeAt = useCallback(
    (lng: number, lat: number) => {
      if (reverseTimerRef.current !== null) {
        window.clearTimeout(reverseTimerRef.current);
      }
      reverseAbortRef.current?.abort();
      startPending({ lat, lng });

      const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;

      reverseTimerRef.current = window.setTimeout(async () => {
        reverseTimerRef.current = null;

        if (reverseCacheRef.current.has(key)) {
          const cached = reverseCacheRef.current.get(key) ?? null;
          if (cached) {
            select(cached);
          } else {
            clearPending();
          }
          return;
        }

        const controller = new AbortController();
        reverseAbortRef.current = controller;

        try {
          const response = await fetch(
            `/api/geocode?lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}`,
            { signal: controller.signal },
          );

          if (!response.ok) {
            throw new Error(`Geocodificación inversa falló (${response.status})`);
          }

          const data = (await response.json()) as GeocodeReverseResponse;
          reverseCacheRef.current.set(key, data.place);

          if (controller.signal.aborted) return;

          if (data.place) {
            select(data.place);
          } else {
            clearPending();
          }
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
          console.error("[map] Error al geocodificar el punto:", error);
          clearPending();
        }
      }, 400);
    },
    [clearPending, select, startPending],
  );

  const handleClick = useCallback(
    (event: MapLayerMouseEvent) => {
      const map = mapRef.current?.getMap();
      if (!map) return;

      const down = pointerDownRef.current;
      pointerDownRef.current = null;
      if (
        down &&
        Math.hypot(event.point.x - down.x, event.point.y - down.y) > 6
      ) {
        return;
      }

      // Si hay cientos de puntos se usa una capa nativa: comprobar primero.
      if (
        markerPlaces.length > MARKER_LIMIT &&
        map.getLayer("visited-points-native")
      ) {
        const hits = map.queryRenderedFeatures(event.point, {
          layers: ["visited-points-native"],
        });
        const id = hits[0]?.properties?.id;
        if (typeof id === "string") {
          const place = placesById.get(id);
          if (place) {
            select(placeToCandidate(place));
            return;
          }
        }
      }

      const currentZoom = map.getZoom();

      if (currentZoom < 5) {
        if (!map.getLayer("countries-hit")) return;
        const features = map.queryRenderedFeatures(event.point, {
          layers: ["countries-hit"],
        });
        const iso2 = features[0]?.properties?.iso2;
        if (typeof iso2 === "string") {
          const meta = getCountryMeta(iso2);
          if (meta) {
            select(countryToCandidate(meta));
          }
        }
        return;
      }

      reverseGeocodeAt(event.lngLat.lng, event.lngLat.lat);
    },
    [markerPlaces.length, placesById, reverseGeocodeAt, select],
  );

  const handleMouseMove = useCallback(
    (event: MapLayerMouseEvent) => {
      const now = performance.now();
      if (now - lastMoveRef.current < 60) {
        return;
      }
      lastMoveRef.current = now;

      setCursor({ lat: event.lngLat.lat, lng: event.lngLat.lng });

      const map = mapRef.current?.getMap();
      if (!map || !map.getLayer("countries-hit")) {
        setHovered(null);
        return;
      }

      const features = map.queryRenderedFeatures(event.point, {
        layers: ["countries-hit"],
      });
      const properties = features[0]?.properties as
        | { iso2?: string; name?: string }
        | undefined;

      if (typeof properties?.iso2 === "string") {
        setHovered({
          iso2: properties.iso2,
          name: properties.name ?? properties.iso2,
          x: event.point.x,
          y: event.point.y,
        });
        map.getCanvas().style.cursor =
          map.getZoom() < 5 ? "pointer" : "";
      } else {
        setHovered(null);
        map.getCanvas().style.cursor = "";
      }
    },
    [],
  );

  const handleMouseLeave = useCallback(() => {
    setCursor(null);
    setHovered(null);
    const canvas = mapRef.current?.getMap().getCanvas();
    if (canvas) {
      canvas.style.cursor = "";
    }
  }, []);

  const handleMouseDown = useCallback((event: MapLayerMouseEvent) => {
    pointerDownRef.current = { x: event.point.x, y: event.point.y };
  }, []);

  const handleResetView = useCallback(() => {
    if (reverseTimerRef.current !== null) {
      window.clearTimeout(reverseTimerRef.current);
      reverseTimerRef.current = null;
    }
    reverseAbortRef.current?.abort();
    clearSelection();

    const map = mapRef.current?.getMap();
    if (!map) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.easeTo({
      center: [10, 25],
      zoom: map.getMinZoom(),
      duration: reduced ? 0 : 900,
      essential: true,
    });
  }, [clearSelection]);

  const selectedCountryCode =
    selected?.type === "country" ? selected.countryCode : null;

  return (
    <div
      role="region"
      aria-label="Mapa mundial de lugares visitados"
      className="relative h-full w-full bg-tinta"
    >
      <p className="sr-only">
        Mapa interactivo. Usa el buscador o la lista de lugares visitados para
        seleccionar y marcar países, ciudades y puntos sin usar el ratón.
      </p>

      <MapGl
        ref={mapRef}
        initialViewState={{ longitude: 10, latitude: 25, zoom: 1.6 }}
        minZoom={1}
        maxZoom={16}
        maxPitch={0}
        mapStyle={mapStyle}
        attributionControl={{ compact: true }}
        dragRotate={false}
        pitchWithRotate={false}
        touchPitch={false}
        style={{ width: "100%", height: "100%" }}
        onLoad={handleLoad}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onMoveEnd={(event) => setZoom(event.viewState.zoom)}
      >
        <NavigationControl position="bottom-right" showCompass={false} />
        <ResetViewControl onReset={handleResetView} />

        <Source id="grid" type="geojson" data={GRID_DATA}>
          <Layer
            id="grid-lines"
            type="line"
            paint={{
              "line-color": "#3a332b",
              "line-width": 0.5,
              "line-opacity": 0.45,
            }}
          />
        </Source>

        {ready ? (
          <VisitedLayers
            visitedCountryCodes={visitedCountryCodes}
            countriesWithCities={countriesWithCities}
            plannedCountryCodes={plannedCountryCodes}
            plannedCountriesWithCities={plannedCountriesWithCities}
            selectedCountryCode={selectedCountryCode}
          />
        ) : null}

        {ready && markerPlaces.length > MARKER_LIMIT ? (
          <Source id="visited-points" type="geojson" data={pointsGeoJson}>
            <Layer
              id="visited-points-native"
              type="circle"
              paint={{
                "circle-radius": 4.5,
                "circle-color": [
                  "match",
                  ["get", "status"],
                  "planned",
                  "#7d9bb0",
                  "#c8a27a",
                ],
                "circle-stroke-color": "#14110f",
                "circle-stroke-width": 1.2,
              }}
            />
          </Source>
        ) : null}

        {ready && markerPlaces.length <= MARKER_LIMIT
          ? markerPlaces.map((place) => (
              <Marker
                key={place.id}
                longitude={place.lng}
                latitude={place.lat}
                anchor="center"
              >
                <button
                  type="button"
                  aria-label={`${place.name}, ${
                    place.status === "planned" ? "previsto" : "visitado"
                  }. Abrir detalle`}
                  onClick={(event) => {
                    event.stopPropagation();
                    select(placeToCandidate(place));
                  }}
                  className="group flex size-11 items-center justify-center"
                >
                  <span
                    aria-hidden="true"
                    className={`atls-marker-diamond block size-2.5 rotate-45 border border-tinta transition-transform group-hover:scale-125 group-focus-visible:scale-125 ${
                      place.status === "planned" ? "bg-cielo" : "bg-kraft"
                    }`}
                  />
                </button>
              </Marker>
            ))
          : null}

        {selected && selected.type !== "country" ? (
          <Marker longitude={selected.lng} latitude={selected.lat} anchor="center">
            <div
              aria-hidden="true"
              className="pointer-events-none relative flex flex-col items-center"
            >
              <span className="block size-5 rounded-full border border-papel" />
              <span className="mt-1 border border-linea bg-tinta-2 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.04em] whitespace-nowrap text-papel">
                {formatCoordinatesMono(selected.lat, selected.lng)}
              </span>
            </div>
          </Marker>
        ) : null}

        {pendingPoint ? (
          <Marker
            longitude={pendingPoint.lng}
            latitude={pendingPoint.lat}
            anchor="center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none relative flex flex-col items-center"
            >
              <span className="block size-6 animate-pulse rounded-full border border-dashed border-arena" />
              <span className="mt-1 border border-linea bg-tinta-2 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.04em] whitespace-nowrap text-arena">
                Localizando…
              </span>
            </div>
          </Marker>
        ) : null}
      </MapGl>

      {hovered ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-20 border border-linea bg-tinta-2 px-2 py-1 font-mono text-[10px] tracking-[0.08em] text-papel uppercase"
          style={{
            left: Math.min(hovered.x + 14, 9999),
            top: hovered.y + 14,
            transform:
              hovered.x > 0 && hovered.x > window.innerWidth - 200
                ? "translateX(-100%)"
                : undefined,
          }}
        >
          {hovered.name}
          <span className="text-arena"> · {hovered.iso2}</span>
          {visitedCountryCodes.has(hovered.iso2) ? (
            <span className="text-kraft"> · Visitado</span>
          ) : countriesWithCities.has(hovered.iso2) ? (
            <span className="text-arena"> · Con ciudades</span>
          ) : plannedCountryCodes.has(hovered.iso2) ? (
            <span className="text-cielo"> · Previsto</span>
          ) : plannedCountriesWithCities.has(hovered.iso2) ? (
            <span className="text-cielo"> · Con previstos</span>
          ) : null}
        </div>
      ) : null}

      <MapCorners
        cursor={cursor}
        selected={
          selected
            ? { lat: selected.lat, lng: selected.lng }
            : pendingPoint
              ? { lat: pendingPoint.lat, lng: pendingPoint.lng }
              : null
        }
        zoom={zoom}
      />
    </div>
  );
}
