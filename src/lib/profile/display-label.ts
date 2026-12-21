import { DEMO_USER } from "@/lib/auth/demo";
import type { AuthUser } from "@/lib/auth/types";
import type { UserProfile } from "@/lib/firebase/profile";

/** Indica si la sesión actual es la sesión local de demostración. */
export function isDemoUser(user: AuthUser | null | undefined): boolean {
  return Boolean(
    user && (user.provider === "demo" || user.uid === DEMO_USER.uid),
  );
}

/**
 * Nombre visible de la cabecera. En sesiones reales nunca cae al nombre de
 * demostración; en modo demo usa el perfil local o «Viajero demo».
 */
export function resolveUserLabel(
  user: AuthUser | null | undefined,
  profile: UserProfile | null | undefined,
): string {
  if (!user) return "";

  if (isDemoUser(user)) {
    return profile?.displayName || DEMO_USER.displayName || "Modo demo";
  }

  const name = profile?.displayName || user.displayName || "";
  if (name === DEMO_USER.displayName) {
    return user.email || "Sesión iniciada";
  }

  return name || user.email || "Sesión iniciada";
}
