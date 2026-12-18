import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AdminMetrics, AdminPlanRow, AdminTenantRow } from "../types";

export async function getAdminMetrics(): Promise<AdminMetrics> {
  const supabase = await createServerSupabaseClient();

  const [tenantsRes, plansRes, itemsRes, ordersRes] = await Promise.all([
    supabase.from("tenants").select("id, status, plan_id"),
    supabase
      .from("plans")
      .select("id, name, sort_order")
      .order("sort_order", { ascending: true }),
    supabase.from("menu_items").select("id", { count: "exact", head: true }),
    supabase
      .from("whatsapp_orders")
      .select("id", { count: "exact", head: true }),
  ]);

  const tenants = tenantsRes.data ?? [];
  const plans = plansRes.data ?? [];

  const countByPlan = new Map<string, number>();
  for (const tenant of tenants) {
    countByPlan.set(tenant.plan_id, (countByPlan.get(tenant.plan_id) ?? 0) + 1);
  }

  return {
    totalTenants: tenants.length,
    activeTenants: tenants.filter((t) => t.status === "active").length,
    trialTenants: tenants.filter((t) => t.status === "trial").length,
    pausedTenants: tenants.filter(
      (t) => t.status === "suspended" || t.status === "inactive",
    ).length,
    totalItems: itemsRes.count ?? 0,
    totalWhatsappOrders: ordersRes.count ?? 0,
    planDistribution: plans.map((plan) => ({
      planId: plan.id,
      planName: plan.name,
      count: countByPlan.get(plan.id) ?? 0,
    })),
  };
}

export async function getAdminTenants(): Promise<AdminTenantRow[]> {
  const supabase = await createServerSupabaseClient();

  const [tenantsRes, plansRes, profilesRes, itemsRes] = await Promise.all([
    supabase
      .from("tenants")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("plans").select("id, name, max_items"),
    supabase
      .from("profiles")
      .select("tenant_id, email, full_name")
      .eq("role", "owner"),
    supabase.from("menu_items").select("tenant_id"),
  ]);

  const planMap = new Map(
    (plansRes.data ?? []).map((plan) => [plan.id, plan]),
  );
  const ownerMap = new Map(
    (profilesRes.data ?? [])
      .filter((profile) => profile.tenant_id !== null)
      .map((profile) => [profile.tenant_id as string, profile]),
  );

  const itemCountByTenant = new Map<string, number>();
  for (const item of itemsRes.data ?? []) {
    itemCountByTenant.set(
      item.tenant_id,
      (itemCountByTenant.get(item.tenant_id) ?? 0) + 1,
    );
  }

  return (tenantsRes.data ?? []).map((tenant) => {
    const plan = planMap.get(tenant.plan_id);
    const owner = ownerMap.get(tenant.id);
    return {
      tenant,
      planName: plan?.name ?? "Plano removido",
      planMaxItems: plan?.max_items ?? 0,
      ownerEmail: owner?.email ?? null,
      ownerName: owner?.full_name ?? null,
      itemCount: itemCountByTenant.get(tenant.id) ?? 0,
    };
  });
}

export async function getAdminPlans(): Promise<AdminPlanRow[]> {
  const supabase = await createServerSupabaseClient();

  const [plansRes, tenantsRes] = await Promise.all([
    supabase
      .from("plans")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase.from("tenants").select("plan_id"),
  ]);

  const countByPlan = new Map<string, number>();
  for (const tenant of tenantsRes.data ?? []) {
    countByPlan.set(tenant.plan_id, (countByPlan.get(tenant.plan_id) ?? 0) + 1);
  }

  return (plansRes.data ?? []).map((plan) => ({
    plan,
    tenantsCount: countByPlan.get(plan.id) ?? 0,
  }));
}
