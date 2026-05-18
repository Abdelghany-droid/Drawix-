import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import { env } from "./utils/env";

let app: FirebaseApp | null = null;

export function getFirebaseApp() {
  if (app) return app;
  const cfg = env.firebase;
  if (!cfg.apiKey || !cfg.projectId || !cfg.appId) return null;
  app = initializeApp({
    apiKey: cfg.apiKey,
    authDomain: cfg.authDomain,
    projectId: cfg.projectId,
    storageBucket: cfg.storageBucket,
    messagingSenderId: cfg.messagingSenderId,
    appId: cfg.appId
  });
  return app;
}

export async function ensureGuestAuth() {
  const a = getFirebaseApp();
  if (!a) return;
  const auth = getAuth(a);
  if (auth.currentUser) return;
  await signInAnonymously(auth);
}

