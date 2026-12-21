"use client";

import { useState, type FormEvent } from "react";
import { Loader2, LogOut, UserRound } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";

export function NameSetup() {
  const { user, signOut } = useAuth();
  const { error: profileError, saveDisplayName } = useProfile();

  const [name, setName] = useState(user?.displayName ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = name.trim();
  const valid = trimmed.length >= 2 && trimmed.length <= 40;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || saving) return;

    setSaving(true);
    setError(null);

    try {
      await saveDisplayName(trimmed);
    } catch {
      setError(
        "No se pudo guardar tu nombre. Comprueba que las reglas de Firestore estén publicadas e inténtalo de nuevo.",
      );
      setSaving(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-tinta px-4 py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(58,51,43,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(58,51,43,0.55) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <div className="atls-rise relative z-10 w-full max-w-md">
        <p className="font-mono text-[11px] tracking-[0.22em] text-arena uppercase">
          Tu atlas · 02
        </p>
        <h1 className="mt-2 font-display text-4xl leading-none font-semibold text-papel sm:text-5xl">
          ¿Cómo te llamas?
        </h1>
        <p className="mt-4 text-base leading-relaxed text-arena">
          Elige el nombre que se mostrará en tu atlas. Puedes usar tu nombre
          real, un apodo o tu alias de viajero.
        </p>

        {user?.email ? (
          <p className="mt-3 truncate font-mono text-[11px] text-arena">
            Sesión iniciada como {user.email}
          </p>
        ) : null}

        <section
          aria-label="Elegir nombre visible"
          className="mt-6 border border-linea bg-tinta-2 p-4 sm:p-6"
        >
          {profileError && !error ? (
            <p
              role="alert"
              className="mb-4 border border-ladrillo bg-ladrillo/10 px-3 py-2.5 text-sm leading-snug text-papel"
            >
              {profileError}
            </p>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <label
                htmlFor="display-name"
                className="block font-mono text-[11px] tracking-[0.14em] text-arena uppercase"
              >
                Nombre visible
              </label>
              <div className="relative">
                <UserRound
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-arena"
                  aria-hidden="true"
                />
                <input
                  id="display-name"
                  name="displayName"
                  type="text"
                  autoComplete="nickname"
                  autoCapitalize="words"
                  autoFocus
                  maxLength={40}
                  placeholder="Tu nombre o apodo"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  disabled={saving}
                  aria-invalid={error ? true : undefined}
                  aria-describedby="display-name-hint"
                  className="h-11 w-full border border-linea bg-tinta-3 pr-3 pl-9 text-base text-papel placeholder:text-arena/60 outline-none focus-visible:border-kraft disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <p id="display-name-hint" className="text-xs text-arena">
                  Entre 2 y 40 caracteres.
                </p>
                <span
                  aria-hidden="true"
                  className="font-mono text-[10px] text-arena"
                >
                  {trimmed.length}/40
                </span>
              </div>
            </div>

            {error ? (
              <p
                role="alert"
                className="border border-ladrillo bg-ladrillo/10 px-3 py-2.5 text-sm leading-snug text-papel"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={!valid || saving}
              className="flex h-11 w-full items-center justify-center gap-2 bg-kraft px-4 text-sm font-bold text-tinta transition-colors hover:bg-kraft-suave disabled:cursor-not-allowed disabled:opacity-55"
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : null}
              Entrar en mi atlas
            </button>
          </form>
        </section>

        <button
          type="button"
          onClick={() => void signOut()}
          disabled={saving}
          className="mt-5 inline-flex h-11 items-center gap-1.5 text-xs text-arena transition-colors hover:text-papel disabled:opacity-60"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          Cerrar sesión y usar otra cuenta
        </button>
      </div>
    </main>
  );
}
