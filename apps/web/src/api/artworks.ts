import { env } from "../utils/env";

export type Artwork = {
  id: string;
  username: string;
  sessionId: string;
  imageDataUrl: string;
  createdAt: number;
};

export async function fetchArtworks(limit = 200): Promise<Artwork[]> {
  const res = await fetch(`${env.apiUrl}/api/artworks?limit=${encodeURIComponent(String(limit))}`);
  if (!res.ok) throw new Error("Failed to fetch artworks");
  const json = (await res.json()) as { artworks: Artwork[] };
  return json.artworks;
}

export async function pushArtwork(input: {
  username: string;
  sessionId: string;
  imageDataUrl: string;
}): Promise<Artwork> {
  const res = await fetch(`${env.apiUrl}/api/artworks`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input)
  });
  if (!res.ok) throw new Error("Failed to push artwork");
  const json = (await res.json()) as { artwork: Artwork };
  return json.artwork;
}

