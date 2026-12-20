"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getReadyD1Database } from "@/lib/db";
import { newId, nowIso, type D1UserRow } from "@/lib/db/helpers";
import { emailSchema, formatZodError } from "@/lib/validation";
import type { ActionResult } from "@/types/domain";
import { hashPassword, verifyPassword } from "./crypto";
import {
  createUserSession,
  destroyCurrentSession,
  setDemoSessionCookie,
} from "./session";

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres."),
  next: z.string().optional(),
});

const firstAdminSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Informe seu nome (mínimo 2 caracteres).")
    .max(80, "Nome muito longo."),
  email: emailSchema,
  password: z
    .string()
    .min(8, "A senha deve ter pelo menos 8 caracteres.")
    .max(72, "Senha muito longa."),
});

export interface SignInInput {
  email: string;
  password: string;
  next?: string;
}

export interface FirstAdminInput {
  fullName: string;
  email: string;
  password: string;
}

function resolveSafeRedirect(
  role: "owner" | "super_admin",
  nextPath?: string,
): string {
  const defaultTarget = role === "super_admin" ? "/admin" : "/painel";
  if (!nextPath || !nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return defaultTarget;
  }
  if (role === "super_admin" && nextPath.startsWith("/admin")) {
    return nextPath;
  }
  if (role === "owner" && nextPath.startsWith("/painel")) {
    return nextPath;
  }
  return defaultTarget;
}

export async function enterDemoModeAction(
  role: "owner" | "super_admin",
): Promise<ActionResult<never>> {
  const db = await getReadyD1Database();
  if (db) {
    return {
      ok: false,
      error: "O modo demonstração fica desativado quando o banco D1 está ativo.",
    };
  }

  await setDemoSessionCookie(role);
  redirect(role === "super_admin" ? "/admin" : "/painel");
}

export async function signInAction(
  input: SignInInput,
): Promise<ActionResult<never>> {
  const db = await getReadyD1Database();
  if (!db) {
    return {
      ok: false,
      error: "Use os botões de demonstração abaixo enquanto o banco não está conectado.",
    };
  }

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const user = await db
    .prepare("SELECT * FROM users WHERE email = ? LIMIT 1")
    .bind(parsed.data.email)
    .first<D1UserRow>();

  if (!user) {
    return {
      ok: false,
      error: "E-mail ou senha incorretos. Confira seus dados e tente novamente.",
    };
  }

  const valid = await verifyPassword(parsed.data.password, user.password_hash);
  if (!valid) {
    return {
      ok: false,
      error: "E-mail ou senha incorretos. Confira seus dados e tente novamente.",
    };
  }

  if (user.role === "owner" && !user.tenant_id) {
    return {
      ok: false,
      error:
        "Sua conta de lojista ainda não está vinculada a uma hamburgueria.",
    };
  }

  await createUserSession(db, user.id);
  redirect(resolveSafeRedirect(user.role, parsed.data.next));
}

export async function setupFirstSuperAdminAction(
  input: FirstAdminInput,
): Promise<ActionResult<never>> {
  const db = await getReadyD1Database();
  if (!db) {
    return {
      ok: false,
      error: "Banco Cloudflare D1 ainda não vinculado.",
    };
  }

  const parsed = firstAdminSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const existingAdmin = await db
    .prepare("SELECT COUNT(*) as total FROM users WHERE role = 'super_admin'")
    .first<{ total: number }>();

  if ((existingAdmin?.total ?? 0) > 0) {
    return {
      ok: false,
      error: "Já existe um super_admin cadastrado. Faça login normalmente.",
    };
  }

  const userId = newId();
  const passwordHash = await hashPassword(parsed.data.password);
  const now = nowIso();

  try {
    await db
      .prepare(
        `INSERT INTO users (id, email, password_hash, full_name, role, tenant_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'super_admin', NULL, ?, ?)`,
      )
      .bind(
        userId,
        parsed.data.email,
        passwordHash,
        parsed.data.fullName,
        now,
        now,
      )
      .run();
  } catch {
    return {
      ok: false,
      error:
        "Não foi possível criar a conta administradora. Verifique o e-mail informado.",
    };
  }

  await createUserSession(db, userId);
  redirect("/admin");
}

export async function signOutAction(): Promise<void> {
  const db = await getReadyD1Database();
  await destroyCurrentSession(db);
  redirect("/entrar");
}
