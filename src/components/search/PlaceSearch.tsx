"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Combobox, useCombobox } from "@mantine/core";
import { Loader2, Search, X } from "lucide-react";

import { useSelectionStore } from "@/stores/selection";
import type { GeocodeSearchResponse } from "@/types/api";
import type { PlaceCandidate, PlaceType } from "@/types/place";
import { PLACE_TYPE_LABEL } from "@/types/place";

type SearchStatus = "idle" | "loading" | "success" | "error";

const GROUPS: { type: PlaceType; label: string }[] = [
  { type: "country", label: "Países" },
  { type: "city", label: "Ciudades" },
  { type: "point", label: "Lugares" },
];

const DEBOUNCE_MS = 300;

export function PlaceSearch() {
  const select = useSelectionStore((state) => state.select);
  const flyTo = useSelectionStore((state) => state.flyTo);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceCandidate[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [opened, setOpened] = useState(false);

  const combobox = useCombobox({
    opened,
    onOpenedChange: setOpened,
    loop: true,
  });

  const cacheRef = useRef(new Map<string, PlaceCandidate[]>());
  const timerRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const cancelPending = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  useEffect(() => {
    return () => cancelPending();
  }, [cancelPending]);

  // Atajo `/` para enfocar el buscador.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.isComposing
      ) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();
      const input = combobox.targetRef.current;
      if (input instanceof HTMLElement) {
        input.focus();
        if (input instanceof HTMLInputElement) {
          input.select();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [combobox]);

  const runSearch = useCallback(
    (rawQuery: string, force = false) => {
      const trimmed = rawQuery.trim();
      if (trimmed.length < 2) {
        setResults([]);
        setStatus("idle");
        setOpened(false);
        return;
      }

      const cacheKey = trimmed.toLocaleLowerCase("es");
      if (!force) {
        const cached = cacheRef.current.get(cacheKey);
        if (cached) {
          setResults(cached);
          setStatus("success");
          setOpened(true);
          return;
        }
      }

      cancelPending();
      setStatus("loading");
      setOpened(true);

      const controller = new AbortController();
      abortRef.current = controller;

      timerRef.current = window.setTimeout(async () => {
        timerRef.current = null;

        try {
          const response = await fetch(
            `/api/geocode?q=${encodeURIComponent(trimmed)}`,
            { signal: controller.signal },
          );

          if (!response.ok) {
            throw new Error(`Búsqueda fallida (${response.status})`);
          }

          const data = (await response.json()) as GeocodeSearchResponse;
          const list = Array.isArray(data.results) ? data.results : [];
          cacheRef.current.set(cacheKey, list);
          setResults(list);
          setStatus("success");
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
          setResults([]);
          setStatus("error");
        }
      }, DEBOUNCE_MS);
    },
    [cancelPending],
  );

  const handleChange = useCallback(
    (value: string) => {
      setQuery(value);
      runSearch(value);
    },
    [runSearch],
  );

  function clearSearch() {
    cancelPending();
    setQuery("");
    setResults([]);
    setStatus("idle");
    setOpened(false);
    const input = combobox.targetRef.current;
    if (input instanceof HTMLElement) {
      input.focus();
    }
  }

  const handleOptionSubmit = useCallback(
    (value: string) => {
      const candidate = results.find((item) => item.id === value);
      if (!candidate) return;

      select(candidate);
      flyTo(
        candidate.lng,
        candidate.lat,
        candidate.type === "country" ? 4 : candidate.type === "city" ? 8 : 10,
      );

      setQuery(candidate.name);
      setResults([]);
      setStatus("idle");
      setOpened(false);
    },
    [flyTo, results, select],
  );

  const grouped = useMemo(
    () =>
      GROUPS.map((group) => ({
        ...group,
        items: results.filter((item) => item.type === group.type),
      })),
    [results],
  );

  const showResults = status === "success" && results.length > 0;

  return (
    <Combobox
      store={combobox}
      onOptionSubmit={handleOptionSubmit}
      width="target"
      position="bottom-start"
      offset={4}
      zIndex={60}
      classNames={{
        dropdown:
          "border border-linea bg-tinta-2 p-0 shadow-none rounded-[2px]",
        options: "p-0",
        option:
          "px-3 py-2.5 text-papel bg-transparent data-[combobox-active]:bg-tinta-3 data-[combobox-selected]:bg-tinta-3",
        groupLabel:
          "px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-arena uppercase bg-tinta border-b border-linea",
      }}
    >
      <div className="relative w-full">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-arena"
        />
        <Combobox.Target withExpandedAttribute>
          <input
            type="text"
            aria-label="Buscar países, ciudades o lugares"
            placeholder="Buscar país, ciudad o lugar…"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => handleChange(event.target.value)}
            onFocus={() => {
              if (query.trim().length >= 2) {
                combobox.openDropdown();
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                if (query) {
                  event.preventDefault();
                  event.stopPropagation();
                  clearSearch();
                }
              }
            }}
            className="h-11 w-full border border-linea bg-tinta-2 pr-10 pl-9 text-base text-papel placeholder:text-arena/70 transition-colors outline-none focus-visible:border-kraft sm:text-sm"
          />
        </Combobox.Target>

        {query ? (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Limpiar búsqueda"
            className="absolute top-1/2 right-0.5 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center text-arena transition-colors hover:text-papel"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 border border-linea px-1.5 py-0.5 font-mono text-[10px] text-arena sm:inline-block"
          >
            /
          </kbd>
        )}
      </div>

      <Combobox.Dropdown>
        {status === "loading" ? (
          <div
            role="status"
            className="flex items-center gap-2 px-3 py-3 text-sm text-arena"
          >
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Buscando…
          </div>
        ) : null}

        {status === "error" ? (
          <div
            role="status"
            className="flex items-center justify-between gap-3 px-3 py-3 text-sm text-papel"
          >
            <span>Error de red. Reintentar</span>
            <button
              type="button"
              onClick={() => runSearch(query, true)}
              className="border border-linea px-2.5 py-1.5 text-xs text-papel transition-colors hover:border-kraft"
            >
              Reintentar
            </button>
          </div>
        ) : null}

        {status === "success" && results.length === 0 ? (
          <div role="status" className="px-3 py-3 text-sm text-arena">
            Sin resultados para «{query.trim()}».
          </div>
        ) : null}

        {showResults ? (
          <Combobox.Options aria-label="Resultados de búsqueda">
            {grouped.map((group) =>
              group.items.length > 0 ? (
                <Combobox.Group key={group.type} label={group.label}>
                  {group.items.map((item) => (
                    <Combobox.Option key={item.id} value={item.id}>
                      <span className="flex items-center justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block truncate text-sm text-papel">
                            {item.name}
                          </span>
                          <span className="block truncate font-mono text-[10px] tracking-[0.06em] text-arena uppercase">
                            {item.type === "country"
                              ? item.countryCode
                              : `${item.countryName} · ${item.countryCode}`}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] tracking-[0.08em] text-arena uppercase">
                          {PLACE_TYPE_LABEL[item.type]}
                        </span>
                      </span>
                    </Combobox.Option>
                  ))}
                </Combobox.Group>
              ) : null,
            )}
          </Combobox.Options>
        ) : null}
      </Combobox.Dropdown>
    </Combobox>
  );
}
