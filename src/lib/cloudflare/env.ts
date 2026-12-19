import "server-only";

import type { D1Database, R2Bucket } from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface CloudflareBindings {
  DB?: D1Database;
  UPLOADS?: R2Bucket;
  NEXT_PUBLIC_APP_URL?: string;
}

export async function getCloudflareBindings(): Promise<CloudflareBindings> {
  try {
    const context = await getCloudflareContext({ async: true });
    return (context?.env as CloudflareBindings | undefined) ?? {};
  } catch {
    return {};
  }
}

export async function getD1Database(): Promise<D1Database | null> {
  const bindings = await getCloudflareBindings();
  return bindings.DB ?? null;
}

export async function getR2Bucket(): Promise<R2Bucket | null> {
  const bindings = await getCloudflareBindings();
  return bindings.UPLOADS ?? null;
}
