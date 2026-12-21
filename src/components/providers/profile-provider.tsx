"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/hooks/use-auth";
import { DEMO_USER } from "@/lib/auth/demo";
import {
  saveProfileDisplayName,
  subscribeProfile,
  type UserProfile,
} from "@/lib/firebase/profile";
import {
  ProfileContext,
  type ProfileContextValue,
} from "@/lib/profile/profile-context";

const DEMO_PROFILE_KEY = "atls:profile:demo-user";
const DEMO_DEFAULT_NAME = DEMO_USER.displayName || "Viajero demo";

function readDemoProfile(): UserProfile {
  const fallback: UserProfile = {
    displayName: DEMO_DEFAULT_NAME,
    createdAt: 0,
    updatedAt: 0,
  };

  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(DEMO_PROFILE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as { displayName?: unknown };
    if (typeof parsed.displayName === "string" && parsed.displayName.trim()) {
      return {
        displayName: parsed.displayName.trim(),
        createdAt: 0,
        updatedAt: 0,
      };
    }
  } catch {
    // localStorage bloqueado o JSON inválido: usamos el nombre por defecto.
  }

  return fallback;
}

function writeDemoProfile(displayName: string): UserProfile {
  const saved: UserProfile = {
    displayName,
    createdAt: 0,
    updatedAt: Date.now(),
  };

  if (typeof window === "undefined") {
    return saved;
  }

  try {
    window.localStorage.setItem(
      DEMO_PROFILE_KEY,
      JSON.stringify({ displayName }),
    );
  } catch {
    // Si localStorage no está disponible, el nombre queda solo en memoria.
  }

  return saved;
}

type StoredProfileState = {
  uid: string | null;
  profile: UserProfile | null;
  error: string | null;
  settled: boolean;
};

type ProfileProviderProps = Readonly<{
  children: ReactNode;
}>;

export function ProfileProvider({ children }: ProfileProviderProps) {
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const isDemo = user?.provider === "demo" || uid === DEMO_USER.uid;

  const [state, setState] = useState<StoredProfileState>({
    uid: null,
    profile: null,
    error: null,
    settled: false,
  });

  useEffect(() => {
    if (!uid) {
      const timer = window.setTimeout(() => {
        setState({ uid: null, profile: null, error: null, settled: true });
      }, 0);
      return () => window.clearTimeout(timer);
    }

    // En modo demo el perfil vive en localStorage (no hay Firestore).
    if (isDemo) {
      const timer = window.setTimeout(() => {
        setState({
          uid,
          profile: readDemoProfile(),
          error: null,
          settled: true,
        });
      }, 0);
      return () => window.clearTimeout(timer);
    }

    let active = true;

    const unsubscribe = subscribeProfile(
      uid,
      (next) => {
        if (!active) return;
        setState({ uid, profile: next, error: null, settled: true });
      },
      (caught) => {
        if (!active) return;
        setState({
          uid,
          profile: null,
          error:
            caught.message ||
            "No se pudo cargar tu perfil. Comprueba tu conexión.",
          settled: true,
        });
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [isDemo, uid]);

  const current = state.uid === uid ? state : null;
  const profile = current?.profile ?? null;
  const error = current?.error ?? null;
  const loading = Boolean(uid) && !current?.settled;

  const saveDisplayName = useCallback(
    async (displayName: string) => {
      if (!uid) {
        throw new Error("No hay una sesión iniciada.");
      }

      const clean = displayName.trim();
      if (clean.length < 2 || clean.length > 40) {
        throw new Error("El nombre debe tener entre 2 y 40 caracteres.");
      }

      if (isDemo) {
        const saved = writeDemoProfile(clean);
        setState({ uid, profile: saved, error: null, settled: true });
        return;
      }

      const createdAt =
        (state.uid === uid ? state.profile?.createdAt : 0) || Date.now();
      const saved = await saveProfileDisplayName(uid, clean, createdAt);
      setState({ uid, profile: saved, error: null, settled: true });
    },
    [isDemo, state.profile?.createdAt, state.uid, uid],
  );

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      loading,
      error,
      saveDisplayName,
    }),
    [error, loading, profile, saveDisplayName],
  );

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}
