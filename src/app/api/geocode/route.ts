import { NextResponse } from "next/server";
import { z } from "zod";

import { reverseGeocode, searchPlaces } from "@/lib/geo/geocode";

export const revalidate = 86400;

const searchParamsSchema = z.object({
  q: z.string().trim().min(2).max(120).optional(),
  lat: z.coerce.number().finite().min(-90).max(90).optional(),
  lng: z.coerce.number().finite().min(-180).max(180).optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = {
    q: searchParams.get("q") ?? undefined,
    lat: searchParams.get("lat") || undefined,
    lng: searchParams.get("lng") || undefined,
  };

  const parsed = searchParamsSchema.safeParse(raw);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parámetros de geocodificación no válidos." },
      { status: 400 },
    );
  }

  const { q, lat, lng } = parsed.data;

  try {
    if (q) {
      const results = await searchPlaces(q);
      return NextResponse.json(
        { results },
        {
          headers: {
            "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
          },
        },
      );
    }

    if (typeof lat === "number" && typeof lng === "number") {
      const place = await reverseGeocode(lat, lng);
      return NextResponse.json(
        { place },
        {
          headers: {
            "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
          },
        },
      );
    }

    return NextResponse.json(
      { error: "Indica «q» o «lat» y «lng»." },
      { status: 400 },
    );
  } catch (error) {
    console.error("[api/geocode] Error:", error);
    return NextResponse.json(
      { error: "No se pudo completar la búsqueda. Inténtalo de nuevo." },
      { status: 502 },
    );
  }
}
