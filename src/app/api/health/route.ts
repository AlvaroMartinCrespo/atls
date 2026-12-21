import { NextResponse } from "next/server";

import { isFirebaseConfigured } from "@/lib/firebase/config";

export const dynamic = "force-dynamic";

/**
 * Healthcheck ligero para el cron diario de Cloudflare y monitorización.
 * Funciona aunque todavía no se hayan configurado las variables de Firebase.
 */
export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      firebaseConfigured: isFirebaseConfigured,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
