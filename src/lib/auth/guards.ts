import "server-only";

import { redirect } from "next/navigation";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Plan, Profile, Tenant } from "@/types/domain";

export interface AuthContext {
  userId: string;
  email: string;
  profile: Profile;
}

export interface OwnerAuthContext extends AuthContext {
  tenant: Tenant;
  plan: Plan;
}

export async function getCurrentAuthContext(): Promise<AuthContext | null> {
  if (!hasPublicSupabaseEnv()) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? profile.email,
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

  const supabase = await createServerSupabaseClient();
  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .select("*")
    .eq("id", context.profile.tenant_id)
    .maybeSingle();

  if (tenantError || !tenant) {
    redirect("/entrar?erro=loja-nao-encontrada");
  }

  const { data: plan, error: planError } = await supabase
    .from("plans")
    .select("*")
    .eq("id", tenant.plan_id)
    .maybeSingle();

  if (planError || !plan) {
    redirect("/entrar?erro=plano-nao-encontrado");
  }

  return {
    ...context,
    tenant,
    plan,
  };
}
