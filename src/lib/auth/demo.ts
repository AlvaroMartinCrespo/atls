import type { AuthUser } from "./types";

const DEMO_SESSION_KEY = "atls:demo-session";

/** Usuario ficticio que usa el acceso demo sin credenciales. */
export const DEMO_USER: AuthUser = {
  uid: "demo-user",
  email: "demo@atls.app",
  displayName: "Viajero demo",
  provider: "demo",
};

export function hasDemoSession(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.localStorage.getItem(DEMO_SESSION_KEY) === "true";
  } catch {
    return false;
  }
}

export function readDemoSession(): AuthUser | null {
  return hasDemoSession() ? DEMO_USER : null;
}

export function writeDemoSession(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(DEMO_SESSION_KEY, "true");
  } catch {
    // Si el navegador bloquea localStorage, la sesión demo sigue en memoria.
  }
}

export function clearDemoSession(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(DEMO_SESSION_KEY);
  } catch {
    // Nada que limpiar si localStorage no está disponible.
  }
}
