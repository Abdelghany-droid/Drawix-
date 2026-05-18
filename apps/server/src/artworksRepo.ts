import { z } from "zod";
import { getFirestore, hasFirebaseAdminConfig } from "./firebaseAdmin";
import type { ArtworkDoc } from "./types";
import { nanoid } from "nanoid";

const ArtworkCreateSchema = z.object({
  username: z.string().min(1).max(32),
  sessionId: z.string().min(6).max(128),
  imageDataUrl: z
    .string()
    .min(10)
    .refine((v) => v.startsWith("data:image/"), "imageDataUrl must be a data:image/* URL")
});

export type ArtworkCreateInput = z.infer<typeof ArtworkCreateSchema>;

export function parseArtworkCreateInput(body: unknown): ArtworkCreateInput {
  return ArtworkCreateSchema.parse(body);
}

/** In-process store when Firebase Admin is not configured (demo / local without secrets). */
const memoryArtworks: ArtworkDoc[] = [];
let memoryModeLogged = false;

function logMemoryModeOnce() {
  if (memoryModeLogged) return;
  memoryModeLogged = true;
  // eslint-disable-next-line no-console
  console.warn(
    "[server] Firestore: using in-memory artwork store (no Firebase Admin env). Data resets on restart. Set FIREBASE_SERVICE_ACCOUNT_JSON for production persistence."
  );
}

export async function createArtwork(input: ArtworkCreateInput): Promise<ArtworkDoc> {
  const id = nanoid(12);
  const doc: ArtworkDoc = {
    id,
    username: input.username.trim(),
    sessionId: input.sessionId,
    imageDataUrl: input.imageDataUrl,
    createdAt: Date.now()
  };

  if (!hasFirebaseAdminConfig()) {
    logMemoryModeOnce();
    memoryArtworks.push(doc);
    return doc;
  }

  const db = getFirestore();
  await db.collection("artworks").doc(id).set(doc, { merge: false });
  return doc;
}

export async function listArtworks(limit = 200): Promise<ArtworkDoc[]> {
  if (!hasFirebaseAdminConfig()) {
    logMemoryModeOnce();
    return [...memoryArtworks]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit);
  }

  const db = getFirestore();
  const snap = await db.collection("artworks").orderBy("createdAt", "desc").limit(limit).get();
  return snap.docs.map((d) => d.data() as ArtworkDoc);
}
