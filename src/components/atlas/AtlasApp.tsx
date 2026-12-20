"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  List as ListIcon,
  LogOut,
  Map as MapIcon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";

import { MobileSheetPresence } from "@/components/atlas/MobilePlaceSheet";
import { VisitedList } from "@/components/list/VisitedList";
import { MapCanvas } from "@/components/map/MapCanvas";
import { PlacePanel } from "@/components/place/PlacePanel";
import { PlaceSearch } from "@/components/search/PlaceSearch";
import { useAuth } from "@/hooks/use-auth";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useVisitedPlaces } from "@/hooks/use-visited-places";
import { useSelectionStore } from "@/stores/selection";

type MobileTab = "map" | "list";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT" ||
    target.isContentEditable
  );
}

export default function AtlasApp() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const {
    places,
    loading,
    error,
    visitedCountryCodes,
    countriesWithCities,
    getPlace,
    toggle,
    updateDetails,
  } = useVisitedPlaces();

  const selected = useSelectionStore((state) => state.selected);
  const pendingPoint = useSelectionStore((state) => state.pendingPoint);
  const clear = useSelectionStore((state) => state.clear);

  const isMobile = useMediaQuery("(max-width: 767px)");

  const [panelOpen, setPanelOpen] = useState(true);
  const [listOpen, setListOpen] = useState(true);
  const [mobileTab, setMobileTab] = useState<MobileTab>("map");
  const [announcement, setAnnouncement] = useState("");
  const announceTimerRef = useRef<number | null>(null);

  const announce = useCallback((message: string) => {
    setAnnouncement("");
    if (announceTimerRef.current !== null) {
      window.clearTimeout(announceTimerRef.current);
    }
    announceTimerRef.current = window.setTimeout(() => {
      setAnnouncement(message);
    }, 60);
  }, []);

  useEffect(() => {
    return () => {
      if (announceTimerRef.current !== null) {
        window.clearTimeout(announceTimerRef.current);
      }
    };
  }, []);

  const hasPlace = Boolean(selected || pendingPoint);
  const selectionKey =
    selected?.id ??
    (pendingPoint
      ? `pending:${pendingPoint.lat.toFixed(3)}_${pendingPoint.lng.toFixed(3)}`
      : null);

  // Al seleccionar un lugar (render derivado, sin efecto): se abre el panel
  // en escritorio y se vuelve a la pestaña Mapa en móvil.
  const [previousSelectionKey, setPreviousSelectionKey] = useState<
    string | null
  >(null);
  if (selectionKey !== previousSelectionKey) {
    setPreviousSelectionKey(selectionKey);
    if (selectionKey !== null) {
      setPanelOpen(true);
      setMobileTab("map");
    }
  }

  // Esc cierra el lugar seleccionado; P y L pliegan panel y lista en escritorio.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (isEditableTarget(event.target)) return;
        if (document.querySelector('[role="dialog"]')) return;
        if (useSelectionStore.getState().selected || useSelectionStore.getState().pendingPoint) {
          event.preventDefault();
          clear();
        }
        return;
      }

      if (isMobile || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;
      if (document.querySelector('[role="dialog"]')) return;

      const key = event.key.toLowerCase();
      if (key === "p") {
        event.preventDefault();
        setPanelOpen((value) => !value);
      } else if (key === "l") {
        event.preventDefault();
        setListOpen((value) => !value);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [clear, isMobile]);

  const handleSignOut = useCallback(async () => {
    await signOut();
    router.replace("/login");
  }, [router, signOut]);

  const userLabel =
    user?.displayName || user?.email || (user ? "Sesión iniciada" : "");

  const visitedPlace = selected ? getPlace(selected.id) : undefined;
  const visitedThroughChildren = Boolean(
    selected?.type === "country" &&
      places.some(
        (place) =>
          place.type !== "country" &&
          place.countryCode === selected.countryCode,
      ),
  );
  const showMobileSheet = isMobile && hasPlace;

  const panel = (
    <PlacePanel
      key={selected?.id ?? "empty"}
      place={selected}
      pending={Boolean(pendingPoint) && !selected}
      visitedPlace={visitedPlace}
      visitedThroughChildren={visitedThroughChildren}
      onToggle={toggle}
      onUpdateDetails={updateDetails}
      onClose={clear}
      onAnnounce={announce}
    />
  );

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-tinta text-papel md:flex-row">
      <a
        href="#lista-lugares"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:border focus:border-kraft focus:bg-tinta-2 focus:px-3 focus:py-2 focus:text-sm focus:text-papel"
      >
        Saltar a la lista de lugares visitados
      </a>

      {!isMobile && listOpen ? (
        <aside
          key="atlas-left"
          id="lista-lugares"
          aria-label="Lugares visitados"
          className="hidden w-[340px] shrink-0 border-r border-linea bg-tinta-2 lg:flex xl:w-[380px]"
        >
          <VisitedList
            places={places}
            loading={loading}
            error={error}
            userLabel={userLabel}
            onSignOut={handleSignOut}
            onClose={() => setListOpen(false)}
          />
        </aside>
      ) : null}

      <main
        key="atlas-main"
        className="relative flex min-h-0 min-w-0 flex-1 flex-col"
      >
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <MapCanvas
            places={places}
            visitedCountryCodes={visitedCountryCodes}
            countriesWithCities={countriesWithCities}
          />

          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-2 p-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
            <div className="pointer-events-auto w-full max-w-[420px] min-w-0 md:max-w-[min(420px,calc(100%-6rem))]">
              <PlaceSearch />
            </div>

            <div className="pointer-events-auto hidden shrink-0 items-center gap-1 border border-linea bg-tinta-2/95 p-1 md:flex">
              <span
                className="hidden max-w-[160px] truncate px-2 font-mono text-[10px] tracking-[0.06em] text-arena xl:block"
                title={user?.email ?? userLabel}
              >
                {userLabel}
              </span>
              <button
                type="button"
                onClick={() => setListOpen((value) => !value)}
                aria-label={listOpen ? "Ocultar lista de lugares" : "Mostrar lista de lugares"}
                aria-pressed={listOpen}
                title={listOpen ? "Ocultar lista (L)" : "Mostrar lista (L)"}
                className="hidden size-11 items-center justify-center text-arena transition-colors hover:bg-tinta-3 hover:text-papel lg:inline-flex"
              >
                {listOpen ? (
                  <PanelLeftClose className="size-4" aria-hidden="true" />
                ) : (
                  <PanelLeftOpen className="size-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setPanelOpen((value) => !value)}
                aria-label={panelOpen ? "Ocultar panel de detalle" : "Mostrar panel de detalle"}
                aria-pressed={panelOpen}
                title={panelOpen ? "Ocultar panel (P)" : "Mostrar panel (P)"}
                className="inline-flex size-11 items-center justify-center text-arena transition-colors hover:bg-tinta-3 hover:text-papel"
              >
                {panelOpen ? (
                  <PanelRightClose className="size-4" aria-hidden="true" />
                ) : (
                  <PanelRightOpen className="size-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                aria-label={`Cerrar sesión${user?.email ? ` (${user.email})` : ""}`}
                title="Cerrar sesión"
                className="inline-flex size-11 items-center justify-center text-arena transition-colors hover:bg-tinta-3 hover:text-papel"
              >
                <LogOut className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <MobileSheetPresence
            isMobile={isMobile}
            open={showMobileSheet}
            place={selected}
            pending={Boolean(pendingPoint) && !selected}
            visitedPlace={visitedPlace}
            visitedThroughChildren={visitedThroughChildren}
            onToggle={toggle}
            onUpdateDetails={updateDetails}
            onClose={clear}
            onAnnounce={announce}
          />

          {isMobile && mobileTab === "list" ? (
            <div
              id="lista-lugares"
              className="atls-fade absolute inset-0 z-40 flex flex-col bg-tinta-2"
            >
              <VisitedList
                places={places}
                loading={loading}
                error={error}
                userLabel={userLabel}
                onSignOut={handleSignOut}
                onNavigate={() => setMobileTab("map")}
                onClose={() => setMobileTab("map")}
              />
            </div>
          ) : null}
        </div>

        {isMobile ? (
          <nav
            aria-label="Vistas del atlas"
            className="flex shrink-0 border-t border-linea bg-tinta-2 pb-[env(safe-area-inset-bottom)]"
          >
            <button
              type="button"
              onClick={() => setMobileTab("map")}
              aria-current={mobileTab === "map" ? "page" : undefined}
              className={`flex h-11 flex-1 items-center justify-center gap-2 border-r border-linea font-mono text-[11px] tracking-[0.14em] uppercase transition-colors ${
                mobileTab === "map"
                  ? "bg-tinta-3 text-papel"
                  : "text-arena hover:text-papel"
              }`}
            >
              <MapIcon className="size-4" aria-hidden="true" />
              Mapa
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("list")}
              aria-current={mobileTab === "list" ? "page" : undefined}
              className={`flex h-11 flex-1 items-center justify-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors ${
                mobileTab === "list"
                  ? "bg-tinta-3 text-papel"
                  : "text-arena hover:text-papel"
              }`}
            >
              <ListIcon className="size-4" aria-hidden="true" />
              Lista
              <span className="font-mono text-[10px] text-kraft">
                {places.length > 0 ? places.length : ""}
              </span>
            </button>
          </nav>
        ) : null}
      </main>

      {!isMobile && panelOpen ? (
        <aside
          key="atlas-right"
          aria-label="Detalle del lugar"
          className="hidden w-[360px] shrink-0 overflow-y-auto overscroll-contain border-l border-linea bg-tinta-2 md:block lg:w-[400px]"
        >
          {panel}
        </aside>
      ) : null}

      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>
    </div>
  );
}
