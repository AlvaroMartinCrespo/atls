"use client";

import { useMemo, useState } from "react";
import { LogOut, Search, X } from "lucide-react";

import {
  countryToCandidate,
  getCountryMeta,
  normalizeText,
  percentageOfWorld,
  COUNTRY_COUNT,
} from "@/lib/geo/countries";
import { useSelectionStore } from "@/stores/selection";
import type { PlaceCandidate, PlaceType, VisitedPlace } from "@/types/place";
import { PLACE_TYPE_LABEL, createCandidate } from "@/types/place";

type FilterType = "all" | PlaceType;
type SortKey = "recent" | "name" | "country";

type VisitedListProps = Readonly<{
  places: VisitedPlace[];
  loading: boolean;
  error?: string | null;
  userLabel?: string;
  onSignOut: () => Promise<void>;
  onNavigate?: () => void;
  onClose?: () => void;
}>;

type CountryGroup = {
  countryCode: string;
  countryName: string;
  countryPlace?: VisitedPlace;
  children: VisitedPlace[];
};

type VisibleGroup = {
  group: CountryGroup;
  children: VisitedPlace[];
  latestAt: number;
};

const FILTERS: { value: FilterType; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "country", label: "Países" },
  { value: "city", label: "Ciudades" },
  { value: "point", label: "Lugares" },
];

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export function VisitedList({
  places,
  loading,
  error,
  userLabel,
  onSignOut,
  onNavigate,
  onClose,
}: VisitedListProps) {
  const select = useSelectionStore((state) => state.select);
  const flyTo = useSelectionStore((state) => state.flyTo);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [sort, setSort] = useState<SortKey>("recent");
  const [signingOut, setSigningOut] = useState(false);

  const stats = useMemo(() => {
    // Un país cuenta como visitado si está marcado entero o si tiene
    // cualquier ciudad/punto visitado dentro.
    const countries = new Set(places.map((place) => place.countryCode)).size;
    const cities = places.filter((place) => place.type === "city").length;
    const points = places.filter((place) => place.type === "point").length;
    return {
      countries,
      cities,
      points,
      percentage: percentageOfWorld(countries),
    };
  }, [places]);

  const groups = useMemo<VisibleGroup[]>(() => {
    const needle = normalizeText(query);

    const matchesText = (place: VisitedPlace) =>
      normalizeText(place.name).includes(needle) ||
      normalizeText(place.countryName).includes(needle) ||
      normalizeText(place.countryCode).includes(needle);

    const byCountry = new Map<string, CountryGroup>();

    for (const place of places) {
      const code = place.countryCode;
      let group = byCountry.get(code);
      if (!group) {
        group = {
          countryCode: code,
          countryName: place.countryName || code,
          children: [],
        };
        byCountry.set(code, group);
      }

      if (place.type === "country") {
        group.countryPlace = place;
        group.countryName = place.name || place.countryName || code;
      } else {
        group.children.push(place);
      }
    }

    const sortChildren = (items: VisitedPlace[]) =>
      [...items].sort((a, b) => {
        if (sort === "name" || sort === "country") {
          return a.name.localeCompare(b.name, "es");
        }
        return b.createdAt - a.createdAt;
      });

    const visible: VisibleGroup[] = [];

    for (const group of byCountry.values()) {
      const countryMatches =
        !needle ||
        normalizeText(group.countryName).includes(needle) ||
        normalizeText(group.countryCode).includes(needle);
      const anyChildMatches =
        !needle || group.children.some((child) => matchesText(child));

      let children: VisitedPlace[] = [];
      if (filter !== "country") {
        children = group.children.filter((child) => {
          if (filter === "city" && child.type !== "city") return false;
          if (filter === "point" && child.type !== "point") return false;
          if (!needle) return true;
          return countryMatches || matchesText(child);
        });
      }

      let include = false;
      if (filter === "country") {
        include = countryMatches || anyChildMatches;
      } else if (filter === "all") {
        include = countryMatches || children.length > 0;
      } else {
        include = children.length > 0;
      }

      if (!include) continue;

      children = sortChildren(children);

      const timestamps: number[] = [];
      if (group.countryPlace && (filter === "all" || filter === "country")) {
        timestamps.push(group.countryPlace.createdAt);
      }
      for (const child of children) {
        timestamps.push(child.createdAt);
      }

      visible.push({
        group,
        children,
        latestAt:
          timestamps.length > 0
            ? Math.max(...timestamps)
            : (group.countryPlace?.createdAt ?? 0),
      });
    }

    visible.sort((a, b) => {
      if (sort === "name" || sort === "country") {
        return (
          a.group.countryName.localeCompare(b.group.countryName, "es") ||
          a.group.countryCode.localeCompare(b.group.countryCode)
        );
      }
      return (
        b.latestAt - a.latestAt ||
        a.group.countryName.localeCompare(b.group.countryName, "es")
      );
    });

    return visible;
  }, [filter, places, query, sort]);

  const childCount = useMemo(
    () => groups.reduce((total, item) => total + item.children.length, 0),
    [groups],
  );

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await onSignOut();
    } finally {
      setSigningOut(false);
    }
  }

  function openCountry(group: CountryGroup) {
    let candidate: PlaceCandidate;

    if (group.countryPlace) {
      candidate = createCandidate({
        type: "country",
        name: group.countryPlace.name,
        countryCode: group.countryPlace.countryCode,
        countryName: group.countryPlace.countryName,
        lat: group.countryPlace.lat,
        lng: group.countryPlace.lng,
        wikidataId: group.countryPlace.wikidataId,
      });
    } else {
      const meta = getCountryMeta(group.countryCode);
      const base = group.children[0];
      candidate = meta
        ? countryToCandidate(meta)
        : createCandidate({
            type: "country",
            name: group.countryName,
            countryCode: group.countryCode,
            countryName: group.countryName,
            lat: base?.lat ?? 0,
            lng: base?.lng ?? 0,
          });
    }

    select(candidate);
    flyTo(candidate.lng, candidate.lat, 4);
    onNavigate?.();
  }

  function openPlace(place: VisitedPlace) {
    const candidate = createCandidate({
      type: place.type,
      name: place.name,
      countryCode: place.countryCode,
      countryName: place.countryName,
      lat: place.lat,
      lng: place.lng,
      wikidataId: place.wikidataId,
    });
    select(candidate);
    flyTo(
      place.lng,
      place.lat,
      place.type === "country" ? 4 : place.type === "city" ? 8 : 10,
    );
    onNavigate?.();
  }

  const footerText =
    filter === "country"
      ? plural(groups.length, "país", "países")
      : filter === "city"
        ? plural(childCount, "ciudad", "ciudades")
        : filter === "point"
          ? plural(childCount, "lugar", "lugares")
          : `${plural(groups.length, "país", "países")} · ${plural(
              childCount,
              "ciudad o lugar",
              "ciudades y lugares",
            )}`;

  return (
    <div className="flex h-full min-h-0 flex-col bg-tinta-2">
      <header className="shrink-0 border-b border-linea px-4 pt-4 pb-3">
        <div className="flex items-center justify-between gap-2">
          {onNavigate ? (
            <button
              type="button"
              onClick={onNavigate}
              aria-label="Volver al mapa"
              className="flex items-baseline gap-2.5 text-left transition-opacity hover:opacity-85"
            >
              <span className="font-display text-2xl leading-none font-semibold text-papel">
                atls
              </span>
              <span className="font-mono text-[10px] tracking-[0.16em] text-arena uppercase">
                mi atlas
              </span>
            </button>
          ) : (
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-2xl leading-none font-semibold text-papel">
                atls
              </span>
              <span className="font-mono text-[10px] tracking-[0.16em] text-arena uppercase">
                mi atlas
              </span>
            </div>
          )}
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar lista"
              className="inline-flex size-11 items-center justify-center text-arena transition-colors hover:text-papel"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          {userLabel ? (
            <p className="min-w-0 truncate font-mono text-[11px] text-arena">
              {userLabel}
            </p>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => void handleSignOut()}
            disabled={signingOut}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 px-1 text-xs text-arena transition-colors hover:text-papel disabled:opacity-60"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="shrink-0 border-b border-linea px-4 py-3">
        <p
          className="font-mono text-[11px] leading-relaxed tracking-[0.08em] text-papel uppercase"
          title={`Porcentaje calculado sobre ${COUNTRY_COUNT} países`}
        >
          {plural(stats.countries, "País", "Países")} ·{" "}
          {plural(stats.cities, "Ciudad", "Ciudades")}
          {stats.points > 0 ? ` · ${plural(stats.points, "Lugar", "Lugares")}` : ""}{" "}
          · {stats.percentage} % del mundo
        </p>
        <p className="mt-1 text-[11px] leading-snug text-arena">
          Porcentaje sobre {COUNTRY_COUNT} países. Ciudades y lugares visitados
          cuentan también para su país.
        </p>
      </div>

      <div className="shrink-0 space-y-3 border-b border-linea px-4 py-3">
        <div className="relative">
          <label htmlFor="list-filter" className="sr-only">
            Filtrar lugares visitados
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-arena"
          />
          <input
            id="list-filter"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filtrar por nombre o país…"
            className="h-11 w-full border border-linea bg-tinta-3 pr-3 pl-9 text-base text-papel placeholder:text-arena/60 outline-none focus-visible:border-kraft sm:text-sm"
          />
        </div>

        <fieldset>
          <legend className="sr-only">Filtrar por tipo de lugar</legend>
          <div className="grid grid-cols-4 gap-px border border-linea bg-linea">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={filter === item.value}
                onClick={() => setFilter(item.value)}
                className={`h-10 px-1 text-xs transition-colors ${
                  filter === item.value
                    ? "bg-kraft font-bold text-tinta"
                    : "bg-tinta-2 text-arena hover:bg-tinta-3 hover:text-papel"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center gap-2">
          <label
            htmlFor="list-sort"
            className="font-mono text-[10px] tracking-[0.14em] text-arena uppercase"
          >
            Orden
          </label>
          <select
            id="list-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="h-11 flex-1 border border-linea bg-tinta-3 px-2.5 text-sm text-papel outline-none focus-visible:border-kraft"
          >
            <option value="recent">Más reciente</option>
            <option value="name">Nombre</option>
            <option value="country">País</option>
          </select>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
        {error ? (
          <p
            role="alert"
            className="mt-4 border border-ladrillo bg-ladrillo/10 p-3 text-sm leading-relaxed text-papel"
          >
            {error}
          </p>
        ) : null}

        {loading ? (
          <ul role="status" aria-label="Cargando lugares visitados" className="mt-2">
            {[0, 1, 2].map((item) => (
              <li
                key={item}
                aria-hidden="true"
                className="border-b border-linea py-4"
              >
                <div className="h-3 w-1/3 animate-pulse bg-tinta-3" />
                <div className="mt-2 h-2.5 w-1/2 animate-pulse bg-tinta-3" />
              </li>
            ))}
          </ul>
        ) : places.length === 0 ? (
          <p className="py-8 text-sm leading-relaxed text-arena">
            Aún no has marcado nada. Busca un lugar o pulsa en el mapa.
          </p>
        ) : groups.length === 0 ? (
          <div className="py-8">
            <p role="status" className="text-sm leading-relaxed text-arena">
              No hay lugares que coincidan con el filtro.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
              className="mt-3 inline-flex h-11 items-center border border-linea px-3 text-sm text-papel transition-colors hover:border-kraft"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <ol aria-label="Lugares visitados">
            {groups.map(({ group, children }, index) => (
              <li
                key={group.countryCode}
                className="border-b border-linea py-1 last:border-b-0"
              >
                <button
                  type="button"
                  onClick={() => openCountry(group)}
                  className="group flex w-full items-start gap-3 py-2.5 text-left transition-colors hover:bg-tinta-3 focus-visible:bg-tinta-3"
                >
                  <span className="mt-1 w-7 shrink-0 font-mono text-[11px] tracking-[0.06em] text-arena">
                    {String(index + 1).padStart(3, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-lg leading-snug text-papel group-hover:text-kraft">
                      {group.countryName}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[10px] tracking-[0.08em] text-arena uppercase">
                      {PLACE_TYPE_LABEL.country} · {group.countryCode}
                      {!group.countryPlace ? " · Por ciudades" : ""}
                      {group.countryPlace?.visitedAt
                        ? ` · ${group.countryPlace.visitedAt}`
                        : ""}
                    </span>
                  </span>
                </button>

                {children.length > 0 ? (
                  <ol
                    aria-label={`Ciudades y lugares de ${group.countryName}`}
                    className="mb-1 ml-7 border-l border-linea pl-3"
                  >
                    {children.map((child) => (
                      <li key={child.id}>
                        <button
                          type="button"
                          onClick={() => openPlace(child)}
                          className="group flex w-full items-start gap-2.5 py-2 text-left transition-colors hover:bg-tinta-3 focus-visible:bg-tinta-3"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-2 block size-1.5 shrink-0 rotate-45 border border-kraft bg-kraft/35"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-base leading-snug text-papel group-hover:text-kraft">
                              {child.name}
                            </span>
                            <span className="mt-0.5 block truncate font-mono text-[10px] tracking-[0.08em] text-arena uppercase">
                              {PLACE_TYPE_LABEL[child.type]} ·{" "}
                              {child.countryCode}
                              {child.visitedAt ? ` · ${child.visitedAt}` : ""}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className="shrink-0 border-t border-linea px-4 pt-2 pb-2 font-mono text-[10px] leading-relaxed tracking-[0.04em] text-arena uppercase">
        {loading
          ? "Cargando…"
          : filter === "all" && places.length === 0
            ? "0 registros"
            : footerText}
      </p>
    </div>
  );
}
