"use client";

import { useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { Dialog } from "@base-ui/react/dialog";

import type { Photo } from "@/types/api";

type PhotoDialogProps = Readonly<{
  photos: Photo[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}>;

export function PhotoDialog({
  photos,
  index,
  onIndexChange,
  onClose,
}: PhotoDialogProps) {
  const count = photos.length;
  const current = photos[index];

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onIndexChange((index + 1) % count);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        onIndexChange((index - 1 + count) % count);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [count, index, onIndexChange]);

  if (!current) {
    return null;
  }

  return (
    <Dialog.Root
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="atls-fade fixed inset-0 z-50 bg-tinta/95" />
        <Dialog.Popup className="atls-fade fixed inset-0 z-50 flex flex-col bg-tinta outline-none">
          <header className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-linea px-3 pt-[env(safe-area-inset-top)] sm:px-4">
            <p
              aria-hidden="true"
              className="font-mono text-[11px] tracking-[0.14em] text-arena uppercase"
            >
              {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </p>
            <Dialog.Close
              aria-label="Cerrar visor de fotos"
              className="inline-flex size-11 items-center justify-center border border-linea bg-tinta-2 text-papel transition-colors hover:border-kraft"
            >
              <X className="size-4" aria-hidden="true" />
            </Dialog.Close>
          </header>

          <div className="relative min-h-0 flex-1 bg-tinta-2/40">
            <Image
              key={current.id}
              src={current.url}
              alt={`Vista de ${current.title}`}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />

            {count > 1 ? (
              <>
                <button
                  type="button"
                  aria-label="Foto anterior"
                  onClick={() => onIndexChange((index - 1 + count) % count)}
                  className="absolute top-1/2 left-2 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center border border-linea bg-tinta-2 text-papel transition-colors hover:border-kraft"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Foto siguiente"
                  onClick={() => onIndexChange((index + 1) % count)}
                  className="absolute top-1/2 right-2 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center border border-linea bg-tinta-2 text-papel transition-colors hover:border-kraft"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>

          <footer className="shrink-0 border-t border-linea px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-6">
            <Dialog.Title className="font-display text-lg leading-snug font-medium text-papel">
              {current.title}
            </Dialog.Title>
            <Dialog.Description className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px] text-arena">
              <span>
                {current.author} · {current.license}
              </span>
              <a
                href={current.descriptionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-kraft underline underline-offset-2 hover:text-papel"
              >
                Wikimedia Commons
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            </Dialog.Description>
          </footer>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
