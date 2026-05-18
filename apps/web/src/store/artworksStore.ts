import { create } from "zustand";
import type { Artwork } from "../api/artworks";

type State = {
  artworks: Artwork[];
  setArtworks: (items: Artwork[]) => void;
  upsertArtwork: (item: Artwork) => void;
  clear: () => void;
};

export const useArtworksStore = create<State>((set) => ({
  artworks: [],
  setArtworks: (items) =>
    set(() => ({
      artworks: items.slice().sort((a, b) => a.createdAt - b.createdAt)
    })),
  upsertArtwork: (item) =>
    set((s) => {
      const idx = s.artworks.findIndex((a) => a.id === item.id);
      if (idx >= 0) {
        const next = s.artworks.slice();
        next[idx] = item;
        return { artworks: next };
      }
      return { artworks: [...s.artworks, item].sort((a, b) => a.createdAt - b.createdAt) };
    }),
  clear: () => set({ artworks: [] })
}));

