import "server-only";

import { normalizeBurgerLayers } from "@/features/visualizador-3d";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { OpeningHoursMap, WeekdayKey } from "@/types/domain";
import type { OwnerCategory, OwnerMenuItem, OwnerOverviewStats } from "../types";

const WEEKDAY_KEYS: WeekdayKey[] = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"];

export function parseStoreOpeningHours(raw: unknown): OpeningHoursMap {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const source = raw as Record<string, unknown>;
  const out: OpeningHoursMap = {};
  for (const key of WEEKDAY_KEYS) {
    const val = source[key];
    if (typeof val === "string") {
      out[key] = val;
    }
  }
  return out;
}

export async function getOwnerItemCount(tenantId: string): Promise<number> {
  const supabase = await createServerSupabaseClient();
  const { count } = await supabase
    .from("menu_items")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", tenantId);
  return count ?? 0;
}

export async function getOwnerOverviewStats(
  tenantId: string,
): Promise<OwnerOverviewStats> {
  const supabase = await createServerSupabaseClient();

  const [itemsRes, categoriesRes, ordersRes] = await Promise.all([
    supabase
      .from("menu_items")
      .select("is_available, has_3d")
      .eq("tenant_id", tenantId),
    supabase
      .from("categories")
      .select("id", { count: "exact", head: true })
      .eq("tenant_id", tenantId),
    supabase
      .from("whatsapp_orders")
      .select("id", { count: "exact", head: true })
      .eq("tenant_id", tenantId),
  ]);

  const rows = itemsRes.data ?? [];
  return {
    totalItems: rows.length,
    availableItems: rows.filter((r) => r.is_available).length,
    itemsWith3D: rows.filter((r) => r.has_3d).length,
    totalCategories: categoriesRes.count ?? 0,
    whatsappOrdersCount: ordersRes.count ?? 0,
  };
}

export async function getOwnerCategories(
  tenantId: string,
): Promise<OwnerCategory[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return data ?? [];
}

export async function getOwnerItems(tenantId: string): Promise<OwnerMenuItem[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("menu_items")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data ?? []).map((item) => ({
    ...item,
    layers_3d: normalizeBurgerLayers(item.layers_3d),
  }));
}
