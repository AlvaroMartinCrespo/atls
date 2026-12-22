"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";

import { MobileTabBar } from "@/components/atlas/MobileTabBar";
import { VisitedList } from "@/components/list/VisitedList";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { useVisitedPlaces } from "@/hooks/use-visited-places";
import { resolveUserLabel } from "@/lib/profile/display-label";

export default function AtlasPlannedPage() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { profile } = useProfile();
  const { plannedPlaces, loading, error } = useVisitedPlaces();

  // Bloquea el rebote/scroll de la página: solo se desplaza la lista interior.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("atls-scroll-lock");
    return () => root.classList.remove("atls-scroll-lock");
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut();
    router.replace("/login");
  }, [router, signOut]);

  const userLabel = resolveUserLabel(user, profile);

  return (
    <>
      <div className="mx-auto h-dvh w-full max-w-3xl overflow-hidden overscroll-none bg-tinta-2 pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:max-w-none md:border-x md:border-linea md:pb-0">
        <VisitedList
          places={plannedPlaces}
          status="planned"
          loading={loading}
          error={error}
          userLabel={userLabel}
          onSignOut={handleSignOut}
          onNavigate={() => router.push("/")}
        />
      </div>
      <MobileTabBar />
    </>
  );
}
