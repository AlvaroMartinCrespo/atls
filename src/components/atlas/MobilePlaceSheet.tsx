"use client";

import { useState } from "react";
import { ChevronUp } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
  type PanInfo,
} from "motion/react";

import { PlacePanel } from "@/components/place/PlacePanel";
import type { PlaceCandidate, VisitedPlace } from "@/types/place";

type Snap = "half" | "full";

export type MobilePlaceSheetProps = Readonly<{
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

/**
 * Hoja inferior móvil con `motion`: se desliza al seleccionar un lugar y
 * permite arrastrar el asa para cerrarla, dejarla a media altura o ampliarla.
 */
export function MobilePlaceSheet({
  place,
  pending,
  visitedPlace,
  plannedPlace,
  visitedThroughChildren,
  onToggle,
  onTogglePlanned,
  onUpdateDetails,
  onClose,
  onAnnounce,
}: MobilePlaceSheetProps) {
  const reduceMotion = useReducedMotion();
  const dragControls = useDragControls();
  const [snap, setSnap] = useState<Snap>("half");

  function handleDragEnd(_event: unknown, info: PanInfo) {
    const offsetY = info.offset.y;
    const velocityY = info.velocity.y;

    if (offsetY > 110 || velocityY > 700) {
      onClose();
      return;
    }

    if (snap === "half" && (offsetY < -50 || velocityY < -450)) {
      setSnap("full");
    } else if (snap === "full" && (offsetY > 50 || velocityY > 450)) {
      setSnap("half");
    }
  }

  return (
    <motion.section
      role="region"
      aria-label="Detalle del lugar"
      initial={reduceMotion ? { opacity: 0 } : { y: "100%" }}
      animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
      transition={
        reduceMotion
          ? { duration: 0.01 }
          : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }
      }
      className="absolute inset-x-0 bottom-0 z-20 flex flex-col border-t border-linea bg-tinta-2 shadow-none"
      style={{ maxHeight: snap === "full" ? "94%" : "62%" }}
    >
      <div className="relative h-8 shrink-0 border-b border-linea bg-tinta-2">
        <motion.div
          aria-hidden="true"
          drag="y"
          dragControls={dragControls}
          dragListener={false}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.08, bottom: 0.4 }}
          dragSnapToOrigin
          onDragEnd={handleDragEnd}
          onPointerDown={(event) => {
            dragControls.start(event);
          }}
          className="flex h-full w-full cursor-grab touch-none items-center justify-center active:cursor-grabbing"
        >
          <span className="block h-1 w-10 rounded-full bg-arena" />
        </motion.div>

        <button
          type="button"
          aria-label={
            snap === "half"
              ? "Ampliar hoja de detalle"
              : "Reducir hoja de detalle"
          }
          aria-expanded={snap === "full"}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => setSnap((current) => (current === "half" ? "full" : "half"))}
          className="absolute top-0 right-0 inline-flex h-8 w-11 items-center justify-center text-arena transition-colors hover:text-papel"
        >
          <ChevronUp
            className={`size-4 transition-transform ${snap === "full" ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <PlacePanel
          place={place}
          pending={pending}
          visitedPlace={visitedPlace}
          plannedPlace={plannedPlace}
          visitedThroughChildren={visitedThroughChildren}
          onToggle={onToggle}
          onTogglePlanned={onTogglePlanned}
          onUpdateDetails={onUpdateDetails}
          onClose={onClose}
          onAnnounce={onAnnounce}
        />
        {/* Espacio para que el contenido no quede tapado por la barra flotante. */}
        <div
          aria-hidden="true"
          className="h-[calc(4.75rem+env(safe-area-inset-bottom))]"
        />
      </div>
    </motion.section>
  );
}

type MobileSheetPresenceProps = MobilePlaceSheetProps &
  Readonly<{
    isMobile: boolean;
    open: boolean;
  }>;

/** Monta/desmonta la hoja con `AnimatePresence` para animar también la salida. */
export function MobileSheetPresence({
  isMobile,
  open,
  ...props
}: MobileSheetPresenceProps) {
  return (
    <AnimatePresence>
      {isMobile && open ? (
        <MobilePlaceSheet
          key={`mobile-place-sheet-${props.place?.id ?? "pending"}`}
          {...props}
        />
      ) : null}
    </AnimatePresence>
  );
}
