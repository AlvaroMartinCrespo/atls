"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { AuthLoading } from "@/components/auth/auth-loading";
import { useAuth } from "@/hooks/use-auth";
import { getAuthErrorMessage } from "@/lib/auth/errors";

type PendingAction = "google" | "demo" | null;

function GoogleGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="currentColor"
    >
      <path d="M12.24 10.285V14.4h6.806c-.275 1.765-2.056 5.174-6.806 5.174-4.095 0-7.439-3.389-7.439-7.574s3.344-7.574 7.439-7.574c2.33 0 3.891.989 4.785 1.849l3.254-3.138C18.189 1.186 15.479 0 12.24 0c-6.635 0-12 5.365-12 12s5.365 12 12 12c6.926 0 11.52-4.869 11.52-11.726 0-.788-.085-1.39-.189-1.989H12.24z" />
    </svg>
  );
}

export function LoginForm() {
  const router = useRouter();
  const { user, loading, firebaseEnabled, signInWithGoogle, signInDemo } =
    useAuth();

  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/");
    }
  }, [loading, user, router]);

  if (loading || user) {
    return <AuthLoading label="Comprobando sesión…" />;
  }

  const isPending = pendingAction !== null;

  async function runAction(action: Exclude<PendingAction, null>, fn: () => Promise<void>) {
    if (isPending) return;

    setError(null);
    setPendingAction(action);

    try {
      await fn();
    } catch (caught) {
      setError(getAuthErrorMessage(caught));
      setPendingAction(null);
    }
  }

  function handleGoogle() {
    void runAction("google", () => signInWithGoogle());
  }

  function handleDemo() {
    void runAction("demo", () => signInDemo());
  }

  if (!firebaseEnabled) {
    return (
      <div className="w-full">
        <p className="text-sm leading-relaxed text-arena">
          Firebase no está configurado en este entorno. Puedes probar la app en
          modo demo; tus lugares se guardarán solo en este navegador.
        </p>

        {error ? (
          <div
            role="alert"
            className="mt-4 border border-ladrillo bg-ladrillo/10 px-3 py-2.5 text-sm leading-snug text-papel"
          >
            {error}
          </div>
        ) : null}

        <button
          type="button"
          onClick={handleDemo}
          disabled={isPending}
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 border border-linea bg-tinta-3 px-4 text-sm font-bold text-papel transition-colors hover:border-kraft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pendingAction === "demo" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          Probar en modo demo
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      {error ? (
        <div
          role="alert"
          className="mb-5 border border-ladrillo bg-ladrillo/10 px-3 py-2.5 text-sm leading-snug text-papel"
        >
          {error}
        </div>
      ) : null}

      <button
        type="button"
        onClick={handleGoogle}
        disabled={isPending}
        className="flex h-11 w-full items-center justify-center gap-2.5 border border-linea bg-tinta-3 px-4 text-sm font-bold text-papel transition-colors hover:border-kraft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pendingAction === "google" ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <GoogleGlyph className="size-4 text-papel" />
        )}
        Entrar con Google
      </button>

      <p className="mt-4 text-center text-xs leading-relaxed text-arena">
        Tras iniciar sesión te pediremos un nombre visible para tu atlas.
      </p>
    </div>
  );
}
