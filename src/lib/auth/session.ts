import "server-only";

import type { D1Database } from "@cloudflare/workers-types";
import { cookies } from "next/headers";
import { newId, nowIso } from "@/lib/db/helpers";
import { generateSessionToken, hashSessionToken } from "./crypto";

export const SESSION_COOKIE_NAME = "bp_session";
export const DEMO_OWNER_TOKEN = "demo-owner";
export const DEMO_ADMIN_TOKEN = "demo-admin";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 dias

export async function getSessionCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function setDemoSessionCookie(
  role: "owner" | "super_admin",
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    role === "super_admin" ? DEMO_ADMIN_TOKEN : DEMO_OWNER_TOKEN,
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    },
  );
}

export async function createUserSession(
  db: D1Database,
  userId: string,
): Promise<void> {
  const token = generateSessionToken();
  const tokenHash = await hashSessionToken(token);
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_SECONDS * 1000,
  ).toISOString();

  await db
    .prepare(
      "INSERT INTO sessions (id, token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?, ?)",
    )
    .bind(newId(), tokenHash, userId, expiresAt, nowIso())
    .run();

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroyCurrentSession(
  db: D1Database | null,
): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (
    token &&
    db &&
    token !== DEMO_OWNER_TOKEN &&
    token !== DEMO_ADMIN_TOKEN
  ) {
    const tokenHash = await hashSessionToken(token);
    await db
      .prepare("DELETE FROM sessions WHERE token_hash = ?")
      .bind(tokenHash)
      .run();
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}
