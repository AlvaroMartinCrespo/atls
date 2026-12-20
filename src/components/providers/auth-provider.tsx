"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from "firebase/auth";

import {
  clearDemoSession,
  DEMO_USER,
  readDemoSession,
  writeDemoSession,
} from "@/lib/auth/demo";
import { AuthContext, type AuthContextValue } from "@/lib/auth/auth-context";
import type { AuthUser } from "@/lib/auth/types";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/config";

function toAuthUser(user: FirebaseUser): AuthUser {
  const usesGoogle = user.providerData.some(
    (provider) => provider.providerId === "google.com",
  );

  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    provider: usesGoogle ? "google" : "firebase",
  };
}

function createNotConfiguredError() {
  const error = new Error("Firebase no está configurado.") as Error & {
    code?: string;
  };
  error.code = "auth/not-configured";
  return error;
}

type AuthProviderProps = Readonly<{
  children: ReactNode;
}>;

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getFirebaseAuth();

    // Sin Firebase configurado solo existe la sesión demo (localStorage).
    if (!auth) {
      const timeout = window.setTimeout(() => {
        setUser(readDemoSession());
        setLoading(false);
      }, 0);

      return () => window.clearTimeout(timeout);
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        clearDemoSession();
        setUser(toAuthUser(firebaseUser));
      } else {
        setUser(readDemoSession());
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const auth = getFirebaseAuth();

    if (!auth) {
      throw createNotConfiguredError();
    }

    clearDemoSession();
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const auth = getFirebaseAuth();

    if (!auth) {
      throw createNotConfiguredError();
    }

    clearDemoSession();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider);
  }, []);

  const signInDemo = useCallback(async () => {
    writeDemoSession();

    const auth = getFirebaseAuth();
    if (auth?.currentUser) {
      await firebaseSignOut(auth);
    }

    setUser(DEMO_USER);
  }, []);

  const signOut = useCallback(async () => {
    clearDemoSession();

    const auth = getFirebaseAuth();
    if (auth?.currentUser) {
      await firebaseSignOut(auth);
    }

    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      firebaseEnabled: isFirebaseConfigured,
      signInWithEmail,
      signInWithGoogle,
      signInDemo,
      signOut,
    }),
    [user, loading, signInWithEmail, signInWithGoogle, signInDemo, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
