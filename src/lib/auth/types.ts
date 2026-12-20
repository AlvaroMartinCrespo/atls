export type AuthProviderId = "firebase" | "google" | "demo";

export type AuthUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  provider: AuthProviderId;
};
