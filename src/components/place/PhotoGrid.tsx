"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import { PhotoDialog } from "@/components/place/PhotoDialog";
import type { Photo, PhotosResponse } from "@/types/api";
import type { PlaceCandidate } from "@/types/place";

type PhotoGridProps = Readonly<{
  place: PlaceCandidate;
}>;

type Status = "loading" | "success" | "error";

function buildPhotosUrl(place: PlaceCandidate): string {
  const params = new URLSearchParams({
    type: place.type,
    q: place.name,
  });

  if (place.type === "country") {
    params.set("countryCode", place.countryCode);
  } else {
    params.set("lat", place.lat.toFixed(5));
    params.set("lng", place.lng.toFixed(5));
    if (place.wikidataId) {
      params.set("wikidataId", place.wikidataId);
    }
  }

  return `/api/photos?${params.toString()}`;
}

function PhotoSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Cargando fotos…</span>
      <ul
        aria-hidden="true"
        className="grid grid-cols-2 gap-px border border-linea bg-linea sm:grid-cols-3"
      >
        <li className="col-span-2 aspect-square animate-pulse bg-tinta-3" />
        <li className="aspect-square animate-pulse bg-tinta-3" />
        <li className="aspect-square animate-pulse bg-tinta-3" />
        <li className="aspect-square animate-pulse bg-tinta-3" />
        <li className="aspect-square animate-pulse bg-tinta-3" />
      </ul>
    </div>
  );
}

export function PhotoGrid({ place }: PhotoGridProps) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(buildPhotosUrl(place), { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Fotos fallaron (${response.status})`);
        }
        const data = (await response.json()) as PhotosResponse;
        if (controller.signal.aborted) return;
        setPhotos(Array.isArray(data.photos) ? data.photos : []);
        setStatus("success");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        if (controller.signal.aborted) return;
        setStatus("error");
      });

    return () => controller.abort();
  }, [attempt, place]);

  if (status === "loading") {
    return <PhotoSkeleton />;
  }

  if (status === "error") {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-3 border border-linea bg-tinta-2 p-3 text-sm text-papel"
      >
        <p>No se pudieron cargar las fotos de este lugar.</p>
        <button
          type="button"
          onClick={() => {
            setStatus("loading");
            setAttempt((value) => value + 1);
          }}
          className="inline-flex h-11 items-center border border-linea px-3 text-sm text-papel transition-colors hover:border-kraft"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (photos.length === 0) {
    return (
      <p className="border border-linea bg-tinta-2 p-3 text-sm leading-relaxed text-arena">
        No hay fotos disponibles de este lugar.
      </p>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-px border border-linea bg-linea sm:grid-cols-3">
        {photos.map((photo, index) => {
          const isHero = index === 0;

          return (
            <li
              key={photo.id}
              className={`flex h-full flex-col bg-tinta ${isHero ? "col-span-2 sm:row-span-2" : ""}`}
            >
              <figure className="flex h-full flex-col">
                <button
                  type="button"
                  onClick={() => setOpenIndex(index)}
                  aria-label={`Ampliar: ${photo.title}`}
                  className="group relative block aspect-square w-full overflow-hidden bg-tinta-3"
                >
                  <Image
                    src={photo.url}
                    alt={`Vista de ${photo.title}`}
                    fill
                    loading={isHero ? "eager" : "lazy"}
                    fetchPriority={isHero ? "high" : "auto"}
                    sizes={
                      isHero
                        ? "(max-width: 768px) 100vw, 280px"
                        : "(max-width: 768px) 50vw, 140px"
                    }
                    className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </button>
                <figcaption className="flex min-h-[3rem] flex-col justify-center px-1.5 py-1.5">
                  <span className="truncate text-xs leading-tight text-papel">
                    {photo.title}
                  </span>
                  <a
                    href={photo.descriptionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 block truncate font-mono text-xs leading-tight text-arena underline-offset-2 hover:text-papel hover:underline"
                    title={`${photo.author} · ${photo.license} — Ver en Wikimedia Commons`}
                  >
                    {photo.author} · {photo.license}
                  </a>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>

      {openIndex !== null ? (
        <PhotoDialog
          photos={photos}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      ) : null}
    </>
  );
}
