"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Loader2, LogOut } from "lucide-react";

import { MobileTabBar } from "@/components/atlas/MobileTabBar";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { useVisitedPlaces } from "@/hooks/use-visited-places";
import { COUNTRY_COUNT, percentageOfWorld } from "@/lib/geo/countries";
import { resolveUserLabel } from "@/lib/profile/display-label";

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export default function AtlasProfilePage() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { profile } = useProfile();
  const { places, plannedPlaces, loading, error } = useVisitedPlaces();
  const [signingOut, setSigningOut] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const stats = useMemo(() => {
    const countries = new Set(places.map((place) => place.countryCode)).size;
    const cities = places.filter((place) => place.type === "city").length;
    const points = places.filter((place) => place.type === "point").length;
    return {
      countries,
      cities,
      points,
      planned: plannedPlaces.length,
      total: places.length + plannedPlaces.length,
      percentage: percentageOfWorld(countries),
    };
  }, [places, plannedPlaces]);

  const userLabel = resolveUserLabel(user, profile);

  const handleSignOut = useCallback(async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
      router.replace("/login");
    } finally {
      setSigningOut(false);
    }
  }, [router, signOut, signingOut]);

  function handleDownloadJson() {
    const backup = {
      app: "atls",
      version: 2,
      exportedAt: new Date().toISOString(),
      places: [...places, ...plannedPlaces],
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const date = new Date().toISOString().slice(0, 10);
    const link = document.createElement("a");
    link.href = url;
    link.download = `atls-backup-${date}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloaded(true);
  }

  return (
    <>
      <div className="min-h-dvh w-full bg-tinta pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:mx-auto md:max-w-3xl md:border-x md:border-linea md:bg-tinta-2 md:pb-0">
        <header className="border-b border-linea px-3 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 md:pt-2.5">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <Link
              href="/"
              aria-label="Volver al mapa"
              className="flex min-w-0 items-baseline gap-2 transition-opacity hover:opacity-85"
            >
              <span className="font-display text-xl leading-none font-semibold text-papel">
                atls
              </span>
              <span className="font-mono text-[9px] tracking-[0.14em] text-arena uppercase">
                mi atlas
              </span>
            </Link>

            <div className="flex min-w-0 items-center gap-0.5">
              {userLabel ? (
                <p
                  className="max-w-[38vw] min-w-0 truncate font-mono text-[10px] text-arena sm:max-w-[200px]"
                  title={userLabel}
                >
                  {userLabel}
                </p>
              ) : null}
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={signingOut}
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
                className="inline-flex size-9 shrink-0 items-center justify-center text-arena transition-colors hover:text-papel disabled:opacity-60"
              >
                {signingOut ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="space-y-8 px-4 py-6 sm:px-6 sm:py-8">
          <section aria-labelledby="perfil-titulo">
            <p className="font-mono text-[10px] tracking-[0.14em] text-arena uppercase">
              Perfil
            </p>
            <h1
              id="perfil-titulo"
              className="mt-2 font-display text-3xl leading-tight font-semibold text-papel sm:text-4xl"
            >
              {userLabel || "Tu atlas"}
            </h1>
            {user?.email && user.email !== userLabel ? (
              <p className="mt-1 font-mono text-[11px] text-arena">{user.email}</p>
            ) : null}
          </section>

          <section aria-labelledby="resumen-titulo">
            <h2
              id="resumen-titulo"
              className="font-mono text-[10px] tracking-[0.14em] text-arena uppercase"
            >
              Resumen
            </h2>

            {error ? (
              <p
                role="alert"
                className="mt-3 border border-ladrillo bg-ladrillo/10 p-2.5 text-sm leading-relaxed text-papel"
              >
                {error}
              </p>
            ) : null}

            <div className="mt-3 border border-linea bg-tinta-2 md:bg-tinta">
              <div className="px-4 py-5 sm:px-6 sm:py-6">
                <p className="font-mono text-[10px] tracking-[0.1em] text-arena uppercase">
                  Países visitados
                </p>
                {loading ? (
                  <div
                    role="status"
                    aria-label="Cargando resumen"
                    className="mt-3 h-12 w-32 animate-pulse bg-tinta-3"
                  />
                ) : (
                  <p className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-5xl leading-none font-semibold text-papel sm:text-6xl">
                      {stats.countries}
                    </span>
                    <span className="font-mono text-sm text-arena">
                      / {COUNTRY_COUNT}
                    </span>
                  </p>
                )}
                <p className="mt-2 font-mono text-[11px] tracking-[0.06em] text-kraft">
                  {stats.percentage} % del mundo
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-px border-t border-linea bg-linea sm:grid-cols-4">
                <div className="bg-tinta-2 px-3 py-3 md:bg-tinta">
                  <dt className="font-mono text-[9px] tracking-[0.1em] text-arena uppercase">
                    Ciudades
                  </dt>
                  <dd className="mt-1 font-display text-2xl text-papel">
                    {loading ? "—" : stats.cities}
                  </dd>
                </div>
                <div className="bg-tinta-2 px-3 py-3 md:bg-tinta">
                  <dt className="font-mono text-[9px] tracking-[0.1em] text-arena uppercase">
                    Lugares
                  </dt>
                  <dd className="mt-1 font-display text-2xl text-papel">
                    {loading ? "—" : stats.points}
                  </dd>
                </div>
                <div className="bg-tinta-2 px-3 py-3 md:bg-tinta">
                  <dt className="font-mono text-[9px] tracking-[0.1em] text-cielo uppercase">
                    Previstos
                  </dt>
                  <dd className="mt-1 font-display text-2xl text-papel">
                    {loading ? "—" : stats.planned}
                  </dd>
                </div>
                <div className="bg-tinta-2 px-3 py-3 md:bg-tinta">
                  <dt className="font-mono text-[9px] tracking-[0.1em] text-arena uppercase">
                    Registros
                  </dt>
                  <dd className="mt-1 font-display text-2xl text-papel">
                    {loading ? "—" : stats.total}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section aria-labelledby="copia-titulo">
            <h2
              id="copia-titulo"
              className="font-mono text-[10px] tracking-[0.14em] text-arena uppercase"
            >
              Copia de seguridad
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-arena">
              Descarga todos tus lugares visitados y previstos en un archivo
              JSON para conservarlos aunque cambies de dispositivo o pierdas el
              acceso a la cuenta.
            </p>
            <button
              type="button"
              onClick={handleDownloadJson}
              disabled={loading}
              className="mt-4 inline-flex h-11 items-center gap-2 bg-kraft px-5 text-sm font-bold text-tinta transition-colors hover:bg-kraft-suave disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="size-4" aria-hidden="true" />
              )}
              Descargar JSON
            </button>
            <p
              role="status"
              aria-live="polite"
              className="mt-2 min-h-5 font-mono text-[10px] text-arena"
            >
              {downloaded
                ? `Descargado: ${plural(stats.total, "registro", "registros")}.`
                : ""}
            </p>
          </section>
        </main>
      </div>
      <MobileTabBar />
    </>
  );
}
