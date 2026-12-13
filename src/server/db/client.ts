import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";

import * as schema from "./schema";

const url = process.env.DATABASE_URL ?? "file:./data/quizzy.db";

if (url.startsWith("file:")) {
  mkdirSync(dirname(url.slice("file:".length)), { recursive: true });
}

const globalForDb = globalThis as unknown as { __quizzyClient?: ReturnType<typeof createClient> };

// Reuse one connection across hot reloads in development.
const client =
  globalForDb.__quizzyClient ?? createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
if (process.env.NODE_ENV !== "production") globalForDb.__quizzyClient = client;

export const db = drizzle(client, { schema });
export type Db = typeof db;
export { schema };
