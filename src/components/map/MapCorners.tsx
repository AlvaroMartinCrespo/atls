"use client";

import { formatCoordinatesMono } from "@/lib/geo/countries";

type MapCornersProps = Readonly<{
  cursor: { lat: number; lng: number } | null;
  selected: { lat: number; lng: number } | null;
  zoom: number;
}>;

function formatScale(zoom: number, lat: number): string {
  const metersPerPixel =
    (156543.03392 * Math.cos((Math.max(-85, Math.min(85, lat)) * Math.PI) / 180)) /
    Math.pow(2, zoom);
  const denominator = metersPerPixel / 0.0002645833;

  if (denominator >= 1_000_000) {
    return `1:${(denominator / 1_000_000).toFixed(0)} M`;
  }

  return `1:${(denominator / 1_000).toFixed(0)} k`;
}

export function MapCorners({ cursor, selected, zoom }: MapCornersProps) {
  const point = cursor ?? selected;
  const coords = point
    ? formatCoordinatesMono(point.lat, point.lng)
    : "—°N · —°E";
  const scale = formatScale(zoom, point?.lat ?? 25);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 z-10 flex flex-wrap items-center gap-x-2 gap-y-0.5 border border-linea bg-tinta-2/95 px-2.5 py-1.5 font-mono text-[10px] tracking-[0.08em] text-arena uppercase sm:bottom-3 sm:left-3 sm:text-[11px]"
    >
      <span className="text-papel">{coords}</span>
      <span className="hidden sm:inline">·</span>
      <span className="hidden sm:inline">Z {zoom.toFixed(1)}</span>
      <span className="hidden sm:inline">·</span>
      <span className="hidden sm:inline">{scale}</span>
      <span className="hidden sm:inline">·</span>
      <span className="hidden sm:inline">Retícula 30°</span>
    </div>
  );
}
