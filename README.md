# Shutter Studio — Collaborative Art Wall

An interactive **live-event art experience**:

- Draw on phones/tablets in a private session (`/draw`)
- Press **Push** to publish to the wall
- A giant neon **Display Wall** (`/display`) shows all artworks in real-time with **physics-based non-overlap**

## Tech

- **Web**: React + Vite + TypeScript + Tailwind + Framer Motion + Konva
- **Realtime**: Socket.io
- **Backend**: Node.js + Express
- **Database**: Firebase Firestore (free tier)

## Repo structure

- `apps/web`: frontend
- `apps/server`: backend (Express + Socket.io + Firestore Admin)

## Local development

### 1) Configure env

Create these files:

- `apps/server/.env` (copy from `apps/server/.env.example`)
- `apps/web/.env` (copy from `apps/web/.env.example`)

Set **`VITE_PUBLIC_APP_URL`** to your deployed site (for example `https://your-project.web.app`) so QR codes on the landing page never encode `localhost`. You can also use **Save for QR** on the landing page once (stored in the browser) for venue laptops.

#### Firebase (server)

This project writes to Firestore from the backend using **Firebase Admin**.

Option A (recommended): put your service account JSON into `FIREBASE_SERVICE_ACCOUNT_JSON` (single-line JSON).

Option B: set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (private key must use `\\n` for newlines).

### 2) Install

```bash
npm install
```

### 3) Run (web + server)

```bash
npm run dev
```

- Web: `http://localhost:5173`
- Server: `http://localhost:8787`

## Deployment (free tier friendly)

- **Web**: Firebase Hosting (free tier) or Cloudflare Pages
- **Server**: Render free tier / Railway free tier alternatives / Fly.io free allowances (availability varies)

Recommended approach:

- Deploy `apps/web` as static hosting
- Deploy `apps/server` as a Node service with env vars set

### Firebase Hosting (web)

This repo includes `firebase.json` configured for SPA routing.

```bash
npm run build -w @shutter-studio/web
npx firebase login
npx firebase deploy --only hosting
```

### Notes on the console error you saw

- **Manifest: Line 1, column 1** usually means the browser tried to load a web manifest but received HTML (like `index.html`) or a 404.
- This repo now includes a proper PWA manifest via `vite-plugin-pwa` and generates `dist/manifest.webmanifest` + `dist/sw.js` on build.

### Workbox: “Precaching did not find a match for /draw”

That happens when the service worker handles a **document navigation** to a client route (`/draw`, `/display`) but only precaches hashed assets. The build is configured with **`navigateFallback: "/index.html"`** so those URLs load the SPA shell instead of failing.

### API 500 without Firebase

If Firebase Admin env vars are missing, the server **no longer returns 500** for listing or pushing artwork: it uses an **in-memory store** (data is lost on restart). Configure Firebase for durable production storage.

