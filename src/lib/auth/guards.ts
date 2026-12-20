import "server-only";

import { redirect } from "next/navigation";
import { getReadyD1Database } from "@/lib/db";
import {
  DEMO_ADMIN_ID,
  DEMO_OWNER_ID,
  getDemoStore,
} from "@/lib/db/demo-store";
import {
  mapPlanRow,
  mapProfileRow,
  mapTenantRow,
  nowIso,
  type D1PlanRow,
  type D1TenantRow,
  type D1UserRow,
} from "@/lib/db/helpers";
import type { Plan, Profile, Tenant } from "@/types/domain";
import { hashSessionToken } from "./crypto";
import {
  DEMO_ADMIN_TOKEN,
  DEMO_OWNER_TOKEN,
  getSessionCookie,
} from "./session";

export interface AuthContext {
  userId: string;
  email: string;
  profile: Profile;
}

export interface OwnerAuthContext extends AuthContext {
  tenant: Tenant;
  plan: Plan;
}

export async function hasAnySuperAdmin(): Promise<{
  dbConfigured: boolean;
  hasSuperAdmin: boolean;
}> {
  const db = await getReadyD1Database();
  if (!db) {
    return { dbConfigured: false, hasSuperAdmin: false };
  }

  const row = await db
    .prepare("SELECT COUNT(*) as total FROM users WHERE role = 'super_admin'")
    .first<{ total: number }>();

  return {
    dbConfigured: true,
    hasSuperAdmin: (row?.total ?? 0) > 0,
  };
}

export async function getCurrentAuthContext(): Promise<AuthContext | null> {
  const token = await getSessionCookie();
  if (!token) return null;

  const db = await getReadyD1Database();
  if (!db) {
    // Modo demonstração ativo SOMENTE quando nenhum banco D1 está conectado
    const store = getDemoStore();
    if (token === DEMO_OWNER_TOKEN) {
      const profile = store.profiles.find((p) => p.id === DEMO_OWNER_ID);
      if (profile) {
        return { userId: profile.id, email: profile.email, profile };
      }
    }
    if (token === DEMO_ADMIN_TOKEN) {
      const profile = store.profiles.find((p) => p.id === DEMO_ADMIN_ID);
      if (profile) {
        return { userId: profile.id, email: profile.email, profile };
      }
    }
    return null;
  }

  const tokenHash = await hashSessionToken(token);
  const now = nowIso();

  const row = await db
    .prepare(
      `SELECT u.id, u.email, u.full_name, u.role, u.tenant_id, u.created_at, u.updated_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?
       LIMIT 1`,
    )
    .bind(tokenHash, now)
    .first<Omit<D1UserRow, "password_hash">>();

  if (!row) return null;

  const profile = mapProfileRow(row);
  return {
    userId: profile.id,
    email: profile.email,
    profile,
  };
}

export async function requireAuth(): Promise<AuthContext> {
  const context = await getCurrentAuthContext();
  if (!context) {
    redirect("/entrar");
  }
  return context;
}

export async function requireSuperAdmin(): Promise<AuthContext> {
  const context = await requireAuth();
  if (context.profile.role !== "super_admin") {
    redirect("/painel");
  }
  return context;
}

export async function requireOwner(): Promise<OwnerAuthContext> {
  const context = await requireAuth();

  if (context.profile.role === "super_admin" && !context.profile.tenant_id) {
    redirect("/admin");
  }

  if (!context.profile.tenant_id) {
    redirect("/entrar?erro=sem-loja");
  }

  const db = await getReadyD1Database();
  if (!db) {
    const store = getDemoStore();
    const tenant = store.tenants.find((t) => t.id === context.profile.tenant_id);
    if (!tenant) redirect("/entrar?erro=loja-nao-encontrada");
    const plan = store.plans.find((p) => p.id === tenant.plan_id);
    if (!plan) redirect("/entrar?erro=plano-nao-encontrado");
    return { ...context, tenant, plan };
  }

  const tenantRow = await db
    .prepare("SELECT * FROM tenants WHERE id = ? LIMIT 1")
    .bind(context.profile.tenant_id)
    .first<D1TenantRow>();

  if (!tenantRow) {
    redirect("/entrar?erro=loja-nao-encontrada");
  }

  const planRow = await db
    .prepare("SELECT * FROM plans WHERE id = ? LIMIT 1")
    .bind(tenantRow.plan_id)
    .first<D1PlanRow>();

  if (!planRow) {
    redirect("/entrar?erro=plano-nao-encontrado");
  }

  return {
    ...context,
    tenant: mapTenantRow(tenantRow),
    plan: mapPlanRow(planRow),
  };
}
