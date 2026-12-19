import "server-only";

import type { D1Database } from "@cloudflare/workers-types";
import { getD1Database } from "@/lib/cloudflare/env";
import { ensureDatabaseReady } from "./bootstrap";

export async function getReadyD1Database(): Promise<D1Database | null> {
  const db = await getD1Database();
  if (!db) return null;
  await ensureDatabaseReady(db);
  return db;
}
