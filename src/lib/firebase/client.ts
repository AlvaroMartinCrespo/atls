import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import type { Firestore } from "firebase/firestore";

import { firebaseConfig, isFirebaseConfigured } from "./config";

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let firestoreInstance: Firestore | null = null;

/**
 * App de Firebase (singleton en cliente). Devuelve `null` si Firebase no está
 * configurado. La inicialización es perezosa para no ejecutar nada en SSR.
 */
export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured) {
    return null;
  }

  if (!appInstance) {
    appInstance =
      getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }

  return appInstance;
}

/** Firebase Auth o `null` si faltan variables de entorno. */
export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  if (!app) {
    return null;
  }

  if (!authInstance) {
    authInstance = getAuth(app);
  }

  return authInstance;
}

/**
 * Firestore (SDK web) o `null` si faltan variables de entorno. Se importa de
 * forma dinámica para que el SDK no se evalúe en el servidor: en Cloudflare
 * Workers el bundle de Firestore incluye protobufjs, que usa `new Function`
 * y no está permitido en el runtime.
 */
export async function getFirebaseDb(): Promise<Firestore | null> {
  const app = getFirebaseApp();
  if (!app) {
    return null;
  }

  if (!firestoreInstance) {
    const { getFirestore, initializeFirestore } = await import(
      "firebase/firestore"
    );

    try {
      firestoreInstance = initializeFirestore(app, {
        // Si la red bloquea WebSockets, Firestore detecta y usa long-polling.
        experimentalAutoDetectLongPolling: true,
      });
    } catch {
      firestoreInstance = getFirestore(app);
    }
  }

  return firestoreInstance;
}
