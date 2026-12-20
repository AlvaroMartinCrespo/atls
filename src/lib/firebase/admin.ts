import "server-only";

import {
  applicationDefault,
  cert,
  getApp,
  getApps,
  initializeApp,
  type App,
  type Credential,
  type ServiceAccount,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

const ADMIN_APP_NAME = "orion-admin";

let adminAppInstance: App | null = null;
let adminAuthInstance: Auth | null = null;
let adminDbInstance: Firestore | null = null;

type ServiceAccountJson = {
  project_id?: string;
  client_email?: string;
  private_key?: string;
};

function parseServiceAccount(raw: string): ServiceAccount | null {
  try {
    const trimmed = raw.trim();
    const json = trimmed.startsWith("{")
      ? trimmed
      : Buffer.from(trimmed, "base64").toString("utf8");
    const parsed = JSON.parse(json) as ServiceAccountJson;

    if (
      !parsed.project_id ||
      !parsed.client_email ||
      !parsed.private_key
    ) {
      return null;
    }

    return {
      projectId: parsed.project_id,
      clientEmail: parsed.client_email,
      privateKey: parsed.private_key.replace(/\\n/g, "\n"),
    };
  } catch {
    return null;
  }
}

function getAdminCredential(): Credential | null {
  const rawKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (rawKey) {
    const serviceAccount = parseServiceAccount(rawKey);
    return serviceAccount ? cert(serviceAccount) : null;
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return applicationDefault();
  }

  return null;
}

/**
 * App de Firebase Admin (solo servidor). Requiere
 * `FIREBASE_SERVICE_ACCOUNT_KEY` (JSON en base64 o plano) o
 * `GOOGLE_APPLICATION_CREDENTIALS`. Devuelve `null` si no hay credenciales.
 */
export function getAdminApp(): App | null {
  if (adminAppInstance) {
    return adminAppInstance;
  }

  const existing = getApps().find((app) => app.name === ADMIN_APP_NAME);
  if (existing) {
    adminAppInstance = getApp(ADMIN_APP_NAME);
    return adminAppInstance;
  }

  const credential = getAdminCredential();
  if (!credential) {
    return null;
  }

  adminAppInstance = initializeApp({
    credential,
    projectId:
      process.env.FIREBASE_PROJECT_ID ??
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  }, ADMIN_APP_NAME);

  return adminAppInstance;
}

export function getAdminAuth(): Auth | null {
  const app = getAdminApp();
  if (!app) {
    return null;
  }

  if (!adminAuthInstance) {
    adminAuthInstance = getAuth(app);
  }

  return adminAuthInstance;
}

export function getAdminDb(): Firestore | null {
  const app = getAdminApp();
  if (!app) {
    return null;
  }

  if (!adminDbInstance) {
    adminDbInstance = getFirestore(app);
  }

  return adminDbInstance;
}
