import { io, type Socket } from "socket.io-client";
import { env } from "../utils/env";
import type { Artwork } from "../api/artworks";

export type ServerToClientEvents = {
  hello: (payload: { ok: boolean }) => void;
  "artwork:created": (artwork: Artwork) => void;
};

let socket: Socket<ServerToClientEvents> | null = null;

export function getSocket() {
  if (socket) return socket;
  socket = io(env.apiUrl, {
    transports: ["websocket", "polling"]
  });
  return socket;
}

