import { NextResponse } from "next/server";
import { z } from "zod";

import { getPhotosForPlace } from "@/lib/photos/service";

export const revalidate = 604800;

const querySchema = z.object({
  type: z.enum(["country", "city", "point"]),
  q: z.string().trim().max(120).optional(),
  lat: z.coerce.number().finite().min(-90).max(90).optional(),
  lng: z.coerce.number().finite().min(-180).max(180).optional(),
  wikidataId: z.string().regex(/^Q\d+$/).optional(),
  countryCode: z.string().regex(/^[A-Za-z]{2}$/).optional(),
  countryQid: z.string().regex(/^Q\d+$/).optional(),
});

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=604800, stale-while-revalidate=86400",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = {
    type: searchParams.get("type") ?? undefined,
    q: searchParams.get("q") ?? undefined,
    lat: searchParams.get("lat") || undefined,
    lng: searchParams.get("lng") || undefined,
    wikidataId: searchParams.get("wikidataId") ?? undefined,
    countryCode: searchParams.get("countryCode") ?? undefined,
    countryQid: searchParams.get("countryQid") ?? undefined,
  };

  const parsed = querySchema.safeParse(raw);

  if (!parsed.success) {
    return NextResponse.json(
      { photos: [], error: "Parámetros de fotos no válidos." },
      { status: 400 },
    );
  }

  const { type, q, lat, lng, wikidataId, countryCode, countryQid } = parsed.data;

  const hasLocator =
    (typeof lat === "number" && typeof lng === "number") ||
    Boolean(wikidataId) ||
    (type === "country" && Boolean(countryCode || countryQid));

  if (!hasLocator) {
    return NextResponse.json(
      { photos: [], error: "Falta un lugar válido para buscar fotos." },
      { status: 400 },
    );
  }

  try {
    const photos = await getPhotosForPlace({
      type,
      name: q,
      lat,
      lng,
      wikidataId,
      countryCode,
      countryQid,
    });

    return NextResponse.json({ photos }, { headers: CACHE_HEADERS });
  } catch (error) {
    console.error("[api/photos] Error:", error);
    return NextResponse.json(
      { photos: [], error: "No se pudieron cargar las fotos." },
      { status: 502 },
    );
  }
}
