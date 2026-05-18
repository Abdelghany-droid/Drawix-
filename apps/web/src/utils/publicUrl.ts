import { env } from "./env";

export const LS_EVENT_PUBLIC_BASE = "ss_event_public_base";

/** Normalize origin: no path, no trailing slash. */
export function normalizeWebOrigin(input: string): string {
  const t = input.trim().replace(/\/$/, "");
  if (!t) return "";
  try {
    const u = new URL(t.includes("://") ? t : `https://${t}`);
    return `${u.protocol}//${u.host}`;
  } catch {
    return "";
  }
}

/** True when hostname is localhost, loopback, or a common private/LAN IPv4 range. */
function isLocalOrPrivateHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === "localhost" || h === "127.0.0.1" || h === "[::1]") return true;
  if (h.endsWith(".local")) return true;

  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (!m) return false;
  const a = Number(m[1]);
  const b = Number(m[2]);
  if (a === 10) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 169 && b === 254) return true;
  return false;
}

/**
 * Base origin encoded in QR codes (`…/draw`).
 *
 * Resolution (production-safe, env-first):
 * 1. `VITE_PUBLIC_APP_URL` — canonical public HTTPS origin for the web app (set in CI / hosting env).
 * 2. Production bundle on a public host — `window.location.origin` (Firebase / Vercel / Netlify / etc.).
 * 3. Saved browser override (`ss_event_public_base`) — optional; used for local dev or LAN when (1)(2) don’t apply.
 * 4. Fallback — `window.location.origin` (localhost in `vite dev`, or LAN IP during dev).
 */
export function getPublicAppOrigin(): string {
  if (typeof window === "undefined") return "";

  const fromEnv = normalizeWebOrigin(env.publicAppUrl ?? "");
  if (fromEnv) return fromEnv;

  const host = window.location.hostname;
  const prodOnPublicHost = import.meta.env.PROD && !isLocalOrPrivateHost(host);
  if (prodOnPublicHost) {
    return window.location.origin;
  }

  try {
    const saved = normalizeWebOrigin(localStorage.getItem(LS_EVENT_PUBLIC_BASE) ?? "");
    if (saved) return saved;
  } catch {
    // ignore
  }

  return window.location.origin;
}

export function setPublicAppOriginOverride(origin: string): void {
  const n = normalizeWebOrigin(origin);
  if (!n) {
    localStorage.removeItem(LS_EVENT_PUBLIC_BASE);
    return;
  }
  localStorage.setItem(LS_EVENT_PUBLIC_BASE, n);
}

export function getPublicDrawUrl(): string {
  return `${getPublicAppOrigin()}/draw`;
}
