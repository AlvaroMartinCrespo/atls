import { z } from "zod";

import { getFirebaseDb } from "@/lib/firebase/client";

const storedProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(40),
  createdAt: z.number().optional(),
  updatedAt: z.number().optional(),
});

export type UserProfile = {
  displayName: string;
  createdAt: number;
  updatedAt: number;
};

function mapProfile(data: Record<string, unknown>): UserProfile | null {
  const parsed = storedProfileSchema.safeParse(data);
  if (!parsed.success) {
    return null;
  }

  return {
    displayName: parsed.data.displayName,
    createdAt: parsed.data.createdAt ?? 0,
    updatedAt: parsed.data.updatedAt ?? 0,
  };
}

/**
 * Suscripción al perfil del usuario (`users/{uid}`). El nombre que se guarda
 * aquí es el que se muestra en la aplicación.
 */
export function subscribeProfile(
  uid: string,
  onChange: (profile: UserProfile | null) => void,
  onError?: (error: Error) => void,
): () => void {
  let cancelado = false;
  let unsubscribe: (() => void) | null = null;

  void (async () => {
    const db = await getFirebaseDb();
    if (cancelado) return;

    if (!db) {
      onError?.(new Error("Firebase no está configurado."));
      return;
    }

    const { doc, onSnapshot } = await import("firebase/firestore");
    if (cancelado) return;

    unsubscribe = onSnapshot(
      doc(db, "users", uid),
      (snapshot) => {
        if (!snapshot.exists()) {
          onChange(null);
          return;
        }

        onChange(mapProfile(snapshot.data() as Record<string, unknown>));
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
    unsubscribe?.();
  };
}

export async function saveProfileDisplayName(
  uid: string,
  displayName: string,
  createdAt = Date.now(),
): Promise<UserProfile> {
  const clean = displayName.trim();

  if (clean.length < 2 || clean.length > 40) {
    throw new Error("El nombre debe tener entre 2 y 40 caracteres.");
  }

  const db = await getFirebaseDb();
  if (!db) {
    throw new Error("Firebase no está configurado.");
  }

  const { doc, setDoc } = await import("firebase/firestore");
  const updatedAt = Date.now();

  await setDoc(
    doc(db, "users", uid),
    { displayName: clean, createdAt, updatedAt },
    { merge: true },
  );

  return { displayName: clean, createdAt, updatedAt };
}
