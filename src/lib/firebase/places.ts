import type { Firestore } from "firebase/firestore";
import { z } from "zod";

import { DEMO_USER } from "@/lib/auth/demo";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { VisitedPlace } from "@/types/place";

const LOCAL_PLACES_EVENT = "atls:places-changed";

const placeSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["country", "city", "point"]),
  name: z.string().min(1),
  countryCode: z.string().min(2),
  countryName: z.string(),
  lat: z.number(),
  lng: z.number(),
  // Los documentos antiguos no tienen `status`: se consideran visitados.
  status: z.enum(["visited", "planned"]).default("visited"),
  wikidataId: z.string().optional(),
  visitedAt: z.string().optional(),
  note: z.string().optional(),
  createdAt: z.number(),
});

const placesArraySchema = z.array(placeSchema);

function localKey(uid: string): string {
  return `atls:places:${uid}`;
}

function shouldUseLocalStore(uid: string, db: Firestore | null): boolean {
  return uid === DEMO_USER.uid || !db;
}

function readLocalPlaces(uid: string): VisitedPlace[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(localKey(uid));
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    const result = placesArraySchema.safeParse(parsed);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

function writeLocalPlaces(uid: string, places: VisitedPlace[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(localKey(uid), JSON.stringify(places));
  } catch {
    // Si el navegador bloquea localStorage, los cambios quedan solo en memoria.
  }

  window.dispatchEvent(
    new CustomEvent(LOCAL_PLACES_EVENT, { detail: { uid } }),
  );
}

function toFirestoreData(place: VisitedPlace): Record<string, unknown> {
  // Firestore rechaza `undefined`: limpiamos las claves opcionales vacías.
  return JSON.parse(JSON.stringify(place)) as Record<string, unknown>;
}

function mapDoc(id: string, data: Record<string, unknown>): VisitedPlace | null {
  const result = placeSchema.safeParse({ ...data, id: data.id ?? id });
  return result.success ? result.data : null;
}

/**
 * Suscripción en tiempo real a los lugares del usuario.
 * Con Firebase configurado (y un usuario real) usa Firestore; en modo demo
 * (o sin claves) usa localStorage para que el flujo funcione igual.
 */
export function subscribePlaces(
  uid: string,
  onChange: (places: VisitedPlace[]) => void,
  onError?: (error: Error) => void,
): () => void {
  let cancelado = false;
  let unsubscribeFirestore: (() => void) | null = null;
  let unsubscribeLocal: (() => void) | null = null;

  void (async () => {
    const db = await getFirebaseDb();
    if (cancelado) return;

    if (shouldUseLocalStore(uid, db) || !db) {
      const emit = () => {
        if (!cancelado) {
          onChange(readLocalPlaces(uid));
        }
      };

      queueMicrotask(emit);

      const onLocalChange = (event: Event) => {
        if (
          event instanceof CustomEvent &&
          (event.detail as { uid?: string } | null)?.uid === uid
        ) {
          emit();
        }
      };
      const onStorage = (event: StorageEvent) => {
        if (event.key === localKey(uid)) {
          emit();
        }
      };

      window.addEventListener(LOCAL_PLACES_EVENT, onLocalChange);
      window.addEventListener("storage", onStorage);

      unsubscribeLocal = () => {
        window.removeEventListener(LOCAL_PLACES_EVENT, onLocalChange);
        window.removeEventListener("storage", onStorage);
      };
      return;
    }

    // Import dinámico para no cargar Firestore en el servidor (Cloudflare).
    const { collection, onSnapshot } = await import("firebase/firestore");
    if (cancelado) return;

    const placesRef = collection(db, "users", uid, "places");

    unsubscribeFirestore = onSnapshot(
      placesRef,
      (snapshot) => {
        const places = snapshot.docs
          .map((item) => mapDoc(item.id, item.data() as Record<string, unknown>))
          .filter((place): place is VisitedPlace => place !== null);
        onChange(places);
      },
      (error) => {
        onError?.(error);
      },
    );
  })().catch((error: unknown) => {
    if (!cancelado) {
      onError?.(error instanceof Error ? error : new Error(String(error)));
    }
  });

  return () => {
    cancelado = true;
    unsubscribeFirestore?.();
    unsubscribeLocal?.();
  };
}

export async function markVisited(uid: string, place: VisitedPlace): Promise<void> {
  const db = await getFirebaseDb();

  if (shouldUseLocalStore(uid, db) || !db) {
    const places = readLocalPlaces(uid).filter((item) => item.id !== place.id);
    places.push(place);
    writeLocalPlaces(uid, places);
    return;
  }

  const { doc, setDoc } = await import("firebase/firestore");
  await setDoc(
    doc(db, "users", uid, "places", place.id),
    toFirestoreData(place),
  );
}

export async function updatePlace(uid: string, place: VisitedPlace): Promise<void> {
  // `setDoc` reemplaza el documento completo con los mismos datos + cambios.
  await markVisited(uid, place);
}

export async function unmarkVisited(uid: string, placeId: string): Promise<void> {
  const db = await getFirebaseDb();

  if (shouldUseLocalStore(uid, db) || !db) {
    const places = readLocalPlaces(uid).filter((item) => item.id !== placeId);
    writeLocalPlaces(uid, places);
    return;
  }

  const { deleteDoc, doc } = await import("firebase/firestore");
  await deleteDoc(doc(db, "users", uid, "places", placeId));
}
