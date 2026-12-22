"use client";

import { useState, type FormEvent } from "react";
import {
  Bookmark,
  Check,
  Loader2,
  MapPin,
  Plus,
  X,
} from "lucide-react";

import { PhotoGrid } from "@/components/place/PhotoGrid";
import { formatCoordinatesMono } from "@/lib/geo/countries";
import type { PlaceCandidate, VisitedPlace } from "@/types/place";
import { PLACE_TYPE_LABEL } from "@/types/place";

type PlacePanelProps = Readonly<{
  place: PlaceCandidate | null;
  pending: boolean;
  visitedPlace?: VisitedPlace;
  plannedPlace?: VisitedPlace;
  visitedThroughChildren?: boolean;
  onToggle: (place: PlaceCandidate) => Promise<void>;
  onTogglePlanned: (place: PlaceCandidate) => Promise<void>;
  onUpdateDetails: (place: VisitedPlace) => Promise<void>;
  onClose: () => void;
  onAnnounce: (message: string) => void;
}>;

function PanelEmpty() {
  const tips = [
    "Pulsa un país directamente en el mapa.",
    "Acerca el mapa (zoom 5 o más) y pulsa una ciudad o lugar.",
    "Busca con «/» y pulsa Enter para abrir un resultado.",
    "O elige un lugar visitado en la lista.",
  ];

  return (
    <div className="flex h-full flex-col justify-between p-5 sm:p-6">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] text-arena uppercase">
          Panel de lugar
        </p>
        <h2 className="mt-3 font-display text-[28px] leading-tight font-semibold text-papel">
          Elige un lugar en el mapa
        </h2>
        <p className="mt-3 text-base leading-relaxed text-arena">
          Cada lugar que marques aparecerá aquí con sus fotos y se guardará en
          tu atlas privado.
        </p>

        <ol className="mt-6 border-t border-linea">
          {tips.map((tip, index) => (
            <li
              key={tip}
              className="flex gap-3 border-b border-linea py-3 text-sm leading-relaxed text-papel"
            >
              <span className="font-mono text-[11px] tracking-[0.1em] text-kraft">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ol>
      </div>

      <p className="mt-8 font-mono text-[10px] leading-relaxed tracking-[0.04em] text-arena uppercase">
        Mapa © OpenStreetMap contributors · Fotos Wikimedia Commons
      </p>
    </div>
  );
}

function PanelPending() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="p-5 sm:p-6"
    >
      <span className="sr-only">Localizando el lugar…</span>
      <div aria-hidden="true" className="space-y-4">
        <div className="h-3 w-24 animate-pulse bg-tinta-3" />
        <div className="h-8 w-2/3 animate-pulse bg-tinta-3" />
        <div className="h-3 w-1/2 animate-pulse bg-tinta-3" />
        <div className="h-11 w-full animate-pulse bg-tinta-3" />
        <div className="h-3 w-16 animate-pulse bg-tinta-3" />
        <div className="grid grid-cols-2 gap-px border border-linea bg-linea sm:grid-cols-3">
          <div className="col-span-2 aspect-square animate-pulse bg-tinta-3" />
          <div className="aspect-square animate-pulse bg-tinta-3" />
          <div className="aspect-square animate-pulse bg-tinta-3" />
          <div className="aspect-square animate-pulse bg-tinta-3" />
          <div className="aspect-square animate-pulse bg-tinta-3" />
        </div>
      </div>
    </div>
  );
}

type VisitedDetailsProps = {
  place: PlaceCandidate;
  visitedPlace: VisitedPlace;
  onUpdateDetails: (place: VisitedPlace) => Promise<void>;
  onAnnounce: (message: string) => void;
};

function VisitedDetails({
  place,
  visitedPlace,
  onUpdateDetails,
  onAnnounce,
}: VisitedDetailsProps) {
  const [note, setNote] = useState(visitedPlace.note ?? "");
  const [visitedAt, setVisitedAt] = useState(visitedPlace.visitedAt ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    note.trim() !== (visitedPlace.note ?? "") ||
    visitedAt !== (visitedPlace.visitedAt ?? "");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || saving) return;

    setSaving(true);
    setError(null);

    try {
      await onUpdateDetails({
        ...visitedPlace,
        note: note.trim() || undefined,
        visitedAt: visitedAt || undefined,
      });
      onAnnounce(`Nota guardada para ${place.name}`);
    } catch {
      setError("No se pudo guardar la nota. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="detalles-title" className="mt-7 border-t border-linea pt-5">
      <h3
        id="detalles-title"
        className="font-mono text-[11px] tracking-[0.18em] text-arena uppercase"
      >
        Nota / fecha (opcional)
      </h3>

      <form onSubmit={handleSubmit} className="mt-3 space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="visited-at"
            className="block font-mono text-[11px] tracking-[0.12em] text-arena uppercase"
          >
            Fecha de visita
          </label>
          <input
            id="visited-at"
            type="date"
            value={visitedAt}
            onChange={(event) => setVisitedAt(event.target.value)}
            disabled={saving}
            className="h-11 w-full border border-linea bg-tinta-3 px-3 text-base text-papel outline-none focus-visible:border-kraft"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="place-note"
            className="block font-mono text-[11px] tracking-[0.12em] text-arena uppercase"
          >
            Nota
          </label>
          <textarea
            id="place-note"
            rows={3}
            maxLength={600}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            disabled={saving}
            placeholder="Qué viste, con quién fuiste, qué volverías a hacer…"
            className="w-full resize-y border border-linea bg-tinta-3 px-3 py-2.5 text-base leading-relaxed text-papel placeholder:text-arena/60 outline-none focus-visible:border-kraft"
          />
        </div>

        {error ? (
          <p role="alert" className="text-sm text-ladrillo">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={!dirty || saving}
          className="inline-flex h-11 items-center gap-2 border border-linea px-4 text-sm text-papel transition-colors hover:border-kraft disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-linea"
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          Guardar nota
        </button>
      </form>
    </section>
  );
}

export function PlacePanel({
  place,
  pending,
  visitedPlace,
  plannedPlace,
  visitedThroughChildren = false,
  onToggle,
  onTogglePlanned,
  onUpdateDetails,
  onClose,
  onAnnounce,
}: PlacePanelProps) {
  const [busyAction, setBusyAction] = useState<
    "visited" | "planned" | null
  >(null);
  const [confirming, setConfirming] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const busy = busyAction !== null;

  if (pending) {
    return <PanelPending />;
  }

  if (!place) {
    return <PanelEmpty />;
  }

  const isVisited = Boolean(visitedPlace);
  const isPlanned = Boolean(plannedPlace);
  const isImplicitlyVisited =
    !isVisited && place.type === "country" && visitedThroughChildren;

  async function performToggleVisited() {
    if (!place || busy) return;

    setBusyAction("visited");
    setMutationError(null);

    try {
      await onToggle(place);
      setConfirming(false);
      onAnnounce(
        isVisited
          ? place.type === "country" && visitedThroughChildren
            ? `${place.name} ya no está marcado como país entero; sigue visitado por sus ciudades`
            : `${place.name} ya no está marcado como visitado`
          : isPlanned
            ? `${place.name} movido a visitados`
            : isImplicitlyVisited
              ? `${place.name} marcado como país entero`
              : `${place.name} marcado como visitado`,
      );
    } catch {
      setMutationError("No se pudo guardar el cambio. Inténtalo de nuevo.");
    } finally {
      setBusyAction(null);
    }
  }

  async function performTogglePlanned() {
    if (!place || busy) return;

    setBusyAction("planned");
    setMutationError(null);

    try {
      await onTogglePlanned(place);
      onAnnounce(
        isPlanned
          ? `${place.name} ya no está marcado como previsto`
          : isVisited
            ? `${place.name} movido a previstos`
            : `${place.name} marcado como previsto`,
      );
    } catch {
      setMutationError("No se pudo guardar el cambio. Inténtalo de nuevo.");
    } finally {
      setBusyAction(null);
    }
  }

  function handleVisitedButton() {
    if (isVisited && visitedPlace?.note?.trim()) {
      setConfirming(true);
      return;
    }
    void performToggleVisited();
  }

  return (
    <div className="p-5 sm:p-6">
      <header>
        <div className="flex items-start justify-between gap-3">
          <p className="font-mono text-[11px] tracking-[0.18em] text-arena uppercase">
            {PLACE_TYPE_LABEL[place.type]} · {place.countryCode}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle del lugar"
            className="-mt-2 -mr-1 inline-flex size-11 shrink-0 items-center justify-center border border-transparent text-arena transition-colors hover:border-linea hover:text-papel"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <h2 className="mt-1 font-display text-[28px] leading-tight font-semibold text-papel">
          {place.name}
        </h2>
        <p className="mt-2 font-mono text-[12px] leading-relaxed text-arena">
          {PLACE_TYPE_LABEL[place.type]} · {place.countryName} ·{" "}
          {formatCoordinatesMono(place.lat, place.lng)}
        </p>
      </header>

      <div className="mt-5">
        {confirming ? (
          <div
            role="alertdialog"
            aria-label="Confirmar quitar lugar"
            className="border border-linea bg-tinta-2 p-3"
          >
            <p className="text-sm leading-relaxed text-papel">
              {place.type === "country" && visitedThroughChildren
                ? `¿Quitar la marca de país entero de «${place.name}»? Se perderá su nota; tus ciudades seguirán contando como visitadas.`
                : `¿Quitar «${place.name}» del mapa? Se perderá la nota guardada.`}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void performToggleVisited()}
                disabled={busy}
                className="inline-flex h-11 items-center gap-2 border border-ladrillo bg-ladrillo/15 px-3 text-sm text-papel transition-colors hover:bg-ladrillo/30 disabled:opacity-60"
              >
                {busyAction === "visited" ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : null}
                Quitar de todos modos
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={busy}
                className="inline-flex h-11 items-center border border-linea px-3 text-sm text-papel transition-colors hover:border-kraft disabled:opacity-60"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleVisitedButton}
              disabled={busy}
              aria-pressed={isVisited}
              className={
                isVisited
                  ? "inline-flex h-11 w-full items-center justify-center gap-2 border border-kraft bg-transparent px-4 text-sm font-bold text-kraft transition-colors hover:border-kraft-suave hover:bg-tinta-3 disabled:opacity-60"
                  : "inline-flex h-11 w-full items-center justify-center gap-2 bg-kraft px-4 text-sm font-bold text-tinta transition-colors hover:bg-kraft-suave disabled:opacity-60"
              }
            >
              {busyAction === "visited" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : isVisited ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Plus className="size-4" aria-hidden="true" />
              )}
              {isVisited
                ? "Visitado · Quitar"
                : isImplicitlyVisited
                  ? "Marcar país entero"
                  : "Marcar como visitado"}
            </button>

            <button
              type="button"
              onClick={() => void performTogglePlanned()}
              disabled={busy}
              aria-pressed={isPlanned}
              className={
                isPlanned
                  ? "inline-flex h-11 w-full items-center justify-center gap-2 border border-cielo bg-cielo/10 px-4 text-sm font-bold text-cielo transition-colors hover:bg-cielo/20 disabled:opacity-60"
                  : "inline-flex h-11 w-full items-center justify-center gap-2 border border-linea bg-transparent px-4 text-sm font-bold text-papel transition-colors hover:border-cielo hover:text-cielo disabled:opacity-60"
              }
            >
              {busyAction === "planned" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Bookmark className="size-4" aria-hidden="true" />
              )}
              {isPlanned
                ? "Previsto · Quitar"
                : isVisited
                  ? "Mover a previstos"
                  : "Marcar como previsto"}
            </button>
          </div>
        )}

        {isImplicitlyVisited ? (
          <p className="mt-2 text-xs leading-relaxed text-arena">
            Ya cuenta como país visitado por tus ciudades. Márcalo entero para
            rellenarlo en el mapa.
          </p>
        ) : null}

        {isPlanned ? (
          <p className="mt-2 text-xs leading-relaxed text-arena">
            Este lugar está en tu lista de previstos y se muestra en azul en el
            mapa.
          </p>
        ) : null}

        {mutationError ? (
          <p role="alert" className="mt-3 text-sm text-ladrillo">
            {mutationError}
          </p>
        ) : null}
      </div>

      {visitedPlace ? (
        <VisitedDetails
          key={`${place.id}:${visitedPlace.createdAt}`}
          place={place}
          visitedPlace={visitedPlace}
          onUpdateDetails={onUpdateDetails}
          onAnnounce={onAnnounce}
        />
      ) : null}

      <section aria-labelledby="fotos-title" className="mt-7 border-t border-linea pt-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3
            id="fotos-title"
            className="font-mono text-[11px] tracking-[0.18em] text-arena uppercase"
          >
            {place.type === "country"
              ? `Lo más importante de ${place.countryName}`
              : "Fotos"}
          </h3>
          <MapPin
            className="size-4 shrink-0 text-kraft"
            aria-hidden="true"
          />
        </div>

        <PhotoGrid key={place.id} place={place} />
      </section>
    </div>
  );
}
