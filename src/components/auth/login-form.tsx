"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, LogIn, Mail } from "lucide-react";

import { AuthLoading } from "@/components/auth/auth-loading";
import { useAuth } from "@/hooks/use-auth";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import { cn } from "@/lib/utils";

type PendingAction = "google" | "credentials" | "demo" | null;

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

const inputClass =
  "h-11 w-full border border-linea bg-tinta-3 px-3 text-base text-papel placeholder:text-arena/60 transition-colors outline-none focus-visible:border-kraft disabled:cursor-not-allowed disabled:opacity-60";

const labelClass =
  "font-mono text-[11px] tracking-[0.14em] text-arena uppercase";

function Field({
  id,
  label,
  icon,
  children,
}: {
  id: string;
  label: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-arena"
        >
          {icon}
        </span>
        {children}
      </div>
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const {
    user,
    loading,
    firebaseEnabled,
    signInWithEmail,
    signInWithGoogle,
    signInDemo,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runAction("credentials", () => signInWithEmail(email, password));
  }

  function handleGoogle() {
    void runAction("google", () => signInWithGoogle());
  }

  function handleDemo() {
    void runAction("demo", () => signInDemo());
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
        className="flex h-11 w-full items-center justify-center gap-2.5 border border-linea bg-tinta-2 px-4 text-sm font-bold text-papel transition-colors hover:border-kraft hover:bg-tinta-3 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pendingAction === "google" ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <GoogleGlyph className="size-4 text-papel" />
        )}
        Entrar con Google
      </button>

      <div className="my-5 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-linea" />
        <span className="font-mono text-[11px] tracking-[0.14em] text-arena uppercase">
          o con email
        </span>
        <span className="h-px flex-1 bg-linea" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field
          id="email"
          label="Email"
          icon={<Mail className="size-4" />}
        >
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="tu@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isPending}
            required
            className={cn(inputClass, "pl-9")}
          />
        </Field>

        <Field
          id="password"
          label="Contraseña"
          icon={<Lock className="size-4" />}
        >
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isPending}
            required
            className={cn(inputClass, "pr-11 pl-9")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            disabled={isPending}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={showPassword}
            className="absolute top-1/2 right-0.5 inline-flex size-10 -translate-y-1/2 items-center justify-center text-arena transition-colors hover:text-papel disabled:pointer-events-none disabled:opacity-50"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </Field>

        <button
          type="submit"
          disabled={isPending}
          className="flex h-11 w-full items-center justify-center gap-2 bg-kraft px-4 text-sm font-bold text-tinta transition-colors hover:bg-kraft-suave disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pendingAction === "credentials" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogIn className="size-4" aria-hidden="true" />
          )}
          Entrar con email
        </button>
      </form>

      <div className="mt-5 border-t border-linea pt-5">
        <button
          type="button"
          onClick={handleDemo}
          disabled={isPending}
          className="flex h-11 w-full items-center justify-center gap-2 border border-linea bg-transparent px-4 text-sm text-papel transition-colors hover:border-kraft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pendingAction === "demo" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          Probar en modo demo
        </button>
        <p className="mt-3 text-center text-xs leading-relaxed text-arena">
          {firebaseEnabled
            ? "El modo demo guarda tus lugares solo en este navegador."
            : "Firebase no está configurado: el modo demo guarda tus lugares en este navegador. Añade tus claves en .env.local para usar tu cuenta."}
        </p>
      </div>
    </div>
  );
}
