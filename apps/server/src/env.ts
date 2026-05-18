import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const schema = z.object({
  NODE_ENV: z.string().optional(),
  PORT: z.coerce.number().int().positive().default(8787),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),

  // Firebase Admin credentials
  // Option A (recommended): provide a JSON string of the service account.
  FIREBASE_SERVICE_ACCOUNT_JSON: z.string().optional(),

  // Option B: provide individual fields.
  FIREBASE_PROJECT_ID: z.string().optional(),
  FIREBASE_CLIENT_EMAIL: z.string().optional(),
  FIREBASE_PRIVATE_KEY: z.string().optional()
});

export const env = schema.parse(process.env);

