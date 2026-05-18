import admin from "firebase-admin";
import { env } from "./env";

/** True when env has enough data to initialize Firebase Admin (does not validate network). */
export function hasFirebaseAdminConfig(): boolean {
  if (env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim()) {
    try {
      JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON) as admin.ServiceAccount;
      return true;
    } catch {
      return false;
    }
  }
  return !!(env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY);
}

function getCredential() {
  if (env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const parsed = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON) as admin.ServiceAccount;
    return admin.credential.cert(parsed);
  }

  const projectId = env.FIREBASE_PROJECT_ID;
  const clientEmail = env.FIREBASE_CLIENT_EMAIL;
  const privateKey = env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin credentials. Provide FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY."
    );
  }

  return admin.credential.cert({ projectId, clientEmail, privateKey });
}

export function getAdminApp() {
  if (admin.apps.length) return admin.app();

  return admin.initializeApp({
    credential: getCredential()
  });
}

export function getFirestore() {
  if (!hasFirebaseAdminConfig()) {
    throw new Error(
      "Firebase Admin is not configured. Set FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY."
    );
  }
  return admin.firestore(getAdminApp());
}

