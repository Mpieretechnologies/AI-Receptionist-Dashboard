import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type ServiceAccount,
} from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

let firestoreSingleton: Firestore | null | undefined;

function readExplicitProjectId(): string | undefined {
  return (
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.GOOGLE_CLOUD_PROJECT?.trim() ||
    process.env.GCLOUD_PROJECT?.trim() ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
    undefined
  );
}

function tryInitAdminApp(): boolean {
  if (getApps().length > 0) return true;

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const projectId =
        typeof parsed.project_id === "string" ? parsed.project_id.trim() : "";
      const privateKey =
        typeof parsed.private_key === "string" ? parsed.private_key : "";
      const clientEmail =
        typeof parsed.client_email === "string" ? parsed.client_email.trim() : "";

      if (!projectId || !privateKey || !clientEmail) {
        console.warn(
          "[firebase-admin] FIREBASE_SERVICE_ACCOUNT_JSON must include project_id, private_key, and client_email.",
        );
        return false;
      }

      initializeApp({
        credential: cert(parsed as ServiceAccount),
        projectId,
      });
      return true;
    } catch (e) {
      console.warn("[firebase-admin] Invalid FIREBASE_SERVICE_ACCOUNT_JSON", e);
      return false;
    }
  }

  const useAdc =
    process.env.FIREBASE_USE_APPLICATION_DEFAULT_CREDENTIALS === "true" ||
    process.env.FIREBASE_USE_APPLICATION_DEFAULT_CREDENTIALS === "1";

  if (!useAdc) return false;

  const projectId = readExplicitProjectId();
  if (!projectId) {
    console.warn(
      "[firebase-admin] ADC enabled but no project id — set FIREBASE_PROJECT_ID or GOOGLE_CLOUD_PROJECT.",
    );
    return false;
  }

  try {
    initializeApp({
      credential: applicationDefault(),
      projectId,
    });
    return true;
  } catch (e) {
    console.warn("[firebase-admin] applicationDefault() initialization failed", e);
    return false;
  }
}

/** Firestore via Admin SDK when service account JSON (or explicit ADC + project id) is configured. */
export function getAdminFirestore(): Firestore | null {
  if (firestoreSingleton !== undefined) return firestoreSingleton;

  if (!tryInitAdminApp()) {
    firestoreSingleton = null;
    return null;
  }

  try {
    firestoreSingleton = getFirestore(getApps()[0]!);
    return firestoreSingleton;
  } catch (e) {
    console.warn("[firebase-admin] getFirestore failed", e);
    firestoreSingleton = null;
    return null;
  }
}

export function isFirestoreAdminConfigured(): boolean {
  return getAdminFirestore() !== null;
}
