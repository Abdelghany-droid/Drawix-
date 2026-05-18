import http from "http";
import express from "express";
import { Server as SocketIOServer } from "socket.io";
import { env } from "./env";
import { createHttpApp } from "./http";
import { registerSocketHandlers } from "./socket";

const root = express();
const server = http.createServer(root);

const io = new SocketIOServer(server, {
  cors: {
    origin: env.CORS_ORIGIN,
    credentials: true
  }
});

registerSocketHandlers(io);
root.use(createHttpApp(io));

server.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[server] listening on http://localhost:${env.PORT}`);
});

