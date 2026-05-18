import express from "express";
import cors from "cors";
import { ZodError } from "zod";
import { env } from "./env";
import { createArtwork, listArtworks, parseArtworkCreateInput } from "./artworksRepo";
import type { Server as SocketIOServer } from "socket.io";

function asyncHandler(
  fn: (req: express.Request, res: express.Response, next: express.NextFunction) => Promise<void>
) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    void fn(req, res, next).catch(next);
  };
}

export function createHttpApp(io: SocketIOServer) {
  const app = express();

  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true
    })
  );
  app.use(express.json({ limit: "8mb" }));

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.get(
    "/api/artworks",
    asyncHandler(async (req, res) => {
      const limit = Math.min(Number(req.query.limit ?? 200) || 200, 500);
      const docs = await listArtworks(limit);
      res.json({ artworks: docs });
    })
  );

  app.post(
    "/api/artworks",
    asyncHandler(async (req, res) => {
      const input = parseArtworkCreateInput(req.body);
      const doc = await createArtwork(input);
      io.emit("artwork:created", doc);
      res.status(201).json({ artwork: doc });
    })
  );

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err instanceof ZodError) {
      return res.status(400).json({
        error: "VALIDATION_ERROR",
        message: "Invalid request body",
        issues: err.issues
      });
    }

    const message = err instanceof Error ? err.message : "Unknown server error";
    // eslint-disable-next-line no-console
    console.error("[server] error", err);
    return res.status(500).json({
      error: "INTERNAL_SERVER_ERROR",
      message,
      hint:
        message.includes("Firebase Admin") || message.includes("Firestore")
          ? "Set apps/server/.env with FIREBASE_SERVICE_ACCOUNT_JSON (recommended) or FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY. Without credentials, the server uses in-memory storage only."
          : undefined
    });
  });

  return app;
}

