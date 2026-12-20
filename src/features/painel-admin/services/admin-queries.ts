import "server-only";

import { getReadyD1Database } from "@/lib/db";
import { getDemoStore } from "@/lib/db/demo-store";
import {
  mapPlanRow,
  mapTenantRow,
  type D1PlanRow,
  type D1TenantRow,
} from "@/lib/db/helpers";
import type { AdminMetrics, AdminPlanRow, AdminTenantRow } from "../types";

export async function getAdminMetrics(): Promise<AdminMetrics> {
  const db = await getReadyD1Database();
  if (!db) {
    const store = getDemoStore();
    return {
      totalTenants: store.tenants.length,
      activeTenants: store.tenants.filter((t) => t.status === "active").length,
      trialTenants: store.tenants.filter((t) => t.status === "trial").length,
      pausedTenants: store.tenants.filter(
        (t) => t.status === "suspended" || t.status === "inactive",
      ).length,
      totalItems: store.items.length,
      totalWhatsappOrders: store.orders.length,
      planDistribution: store.plans
        .slice()
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((plan) => ({
          planId: plan.id,
          planName: plan.name,
          count: store.tenants.filter((t) => t.plan_id === plan.id).length,
        })),
    };
  }

  const [tenantsRes, plansRes, itemsRow, ordersRow] = await Promise.all([
    db.prepare("SELECT id, status, plan_id FROM tenants").all<{
      id: string;
      status: string;
      plan_id: string;
    }>(),
    db
      .prepare("SELECT id, name, sort_order FROM plans ORDER BY sort_order ASC")
      .all<{ id: string; name: string; sort_order: number }>(),
    db
      .prepare("SELECT COUNT(*) as total FROM menu_items")
      .first<{ total: number }>(),
    db
      .prepare("SELECT COUNT(*) as total FROM whatsapp_orders")
      .first<{ total: number }>(),
  ]);

  const tenants = tenantsRes.results ?? [];
  const plans = plansRes.results ?? [];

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
    totalItems: itemsRow?.total ?? 0,
    totalWhatsappOrders: ordersRow?.total ?? 0,
    planDistribution: plans.map((plan) => ({
      planId: plan.id,
      planName: plan.name,
      count: countByPlan.get(plan.id) ?? 0,
    })),
  };
}

export async function getAdminTenants(): Promise<AdminTenantRow[]> {
  const db = await getReadyD1Database();
  if (!db) {
    const store = getDemoStore();
    return store.tenants.map((tenant) => {
      const plan = store.plans.find((p) => p.id === tenant.plan_id);
      const owner = store.profiles.find(
        (p) => p.role === "owner" && p.tenant_id === tenant.id,
      );
      return {
        tenant,
        planName: plan?.name ?? "Plano removido",
        planMaxItems: plan?.max_items ?? 0,
        ownerEmail: owner?.email ?? null,
        ownerName: owner?.full_name ?? null,
        itemCount: store.items.filter((i) => i.tenant_id === tenant.id).length,
      };
    });
  }

  const [tenantsRes, plansRes, ownersRes, itemCountsRes] = await Promise.all([
    db
      .prepare("SELECT * FROM tenants ORDER BY created_at DESC")
      .all<D1TenantRow>(),
    db
      .prepare("SELECT id, name, max_items FROM plans")
      .all<{ id: string; name: string; max_items: number }>(),
    db
      .prepare(
        "SELECT tenant_id, email, full_name FROM users WHERE role = 'owner' AND tenant_id IS NOT NULL",
      )
      .all<{ tenant_id: string; email: string; full_name: string }>(),
    db
      .prepare(
        "SELECT tenant_id, COUNT(*) as total FROM menu_items GROUP BY tenant_id",
      )
      .all<{ tenant_id: string; total: number }>(),
  ]);

  const planMap = new Map((plansRes.results ?? []).map((p) => [p.id, p]));
  const ownerMap = new Map(
    (ownersRes.results ?? []).map((o) => [o.tenant_id, o]),
  );
  const itemCountMap = new Map(
    (itemCountsRes.results ?? []).map((c) => [c.tenant_id, c.total]),
  );

  return (tenantsRes.results ?? []).map((row) => {
    const tenant = mapTenantRow(row);
    const plan = planMap.get(tenant.plan_id);
    const owner = ownerMap.get(tenant.id);
    return {
      tenant,
      planName: plan?.name ?? "Plano removido",
      planMaxItems: plan?.max_items ?? 0,
      ownerEmail: owner?.email ?? null,
      ownerName: owner?.full_name ?? null,
      itemCount: itemCountMap.get(tenant.id) ?? 0,
    };
  });
}

export async function getAdminPlans(): Promise<AdminPlanRow[]> {
  const db = await getReadyD1Database();
  if (!db) {
    const store = getDemoStore();
    return store.plans
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((plan) => ({
        plan,
        tenantsCount: store.tenants.filter((t) => t.plan_id === plan.id).length,
      }));
  }

  const [plansRes, countsRes] = await Promise.all([
    db
      .prepare("SELECT * FROM plans ORDER BY sort_order ASC")
      .all<D1PlanRow>(),
    db
      .prepare("SELECT plan_id, COUNT(*) as total FROM tenants GROUP BY plan_id")
      .all<{ plan_id: string; total: number }>(),
  ]);

  const countMap = new Map(
    (countsRes.results ?? []).map((c) => [c.plan_id, c.total]),
  );

  return (plansRes.results ?? []).map((row) => {
    const plan = mapPlanRow(row);
    return {
      plan,
      tenantsCount: countMap.get(plan.id) ?? 0,
    };
  });
}
