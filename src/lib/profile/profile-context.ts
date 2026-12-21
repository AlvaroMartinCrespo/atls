import { createContext } from "react";

import type { UserProfile } from "@/lib/firebase/profile";

export type ProfileContextValue = {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  saveDisplayName: (displayName: string) => Promise<void>;
};

export const ProfileContext = createContext<ProfileContextValue | null>(null);
