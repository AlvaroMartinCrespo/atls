"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

import { MobileTabBar } from "@/components/atlas/MobileTabBar";
import { VisitedList } from "@/components/list/VisitedList";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { useVisitedPlaces } from "@/hooks/use-visited-places";

export default function AtlasListPage() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { profile } = useProfile();
  const { places, loading, error } = useVisitedPlaces();

  const handleSignOut = useCallback(async () => {
    await signOut();
    router.replace("/login");
  }, [router, signOut]);

  const userLabel =
    profile?.displayName ||
    user?.displayName ||
    user?.email ||
    (user ? "Sesión iniciada" : "");

  return (
    <>
      <div className="mx-auto h-dvh w-full max-w-3xl overflow-hidden bg-tinta-2 pt-[env(safe-area-inset-top)] pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:max-w-none md:border-x md:border-linea md:pt-0 md:pb-0">
        <VisitedList
          places={places}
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
