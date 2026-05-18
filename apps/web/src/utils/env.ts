export const env = {
  /** Production HTTPS URL of the web app (no trailing slash), e.g. https://your-app.web.app — used for QR if set. */
  publicAppUrl: import.meta.env.VITE_PUBLIC_APP_URL as string | undefined,
  apiUrl: (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8787",
  firebase: {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
    appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined
  }
};

