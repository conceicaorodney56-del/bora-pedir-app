import "server-only";

import { normalizeBurgerLayers } from "@/features/visualizador-3d";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { OpeningHoursMap, WeekdayKey } from "@/types/domain";
import type { PublicMenuItem, PublicMenuResult } from "../types";

const WEEKDAY_KEYS: WeekdayKey[] = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"];

function parseOpeningHours(raw: unknown): OpeningHoursMap {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const source = raw as Record<string, unknown>;
  const result: OpeningHoursMap = {};
  for (const key of WEEKDAY_KEYS) {
    const val = source[key];
    if (typeof val === "string" && val.trim().length > 0) {
      result[key] = val.trim();
    }
  }
  return result;
}

export async function getPublicMenuBySlug(rawSlug: string): Promise<PublicMenuResult> {
  const slug = rawSlug.trim().toLowerCase();
  if (!slug) {
    return { status: "not_found" };
  }

  if (!hasPublicSupabaseEnv()) {
    return {
      status: "unconfigured",
      message:
        "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY em .env.local e execute 0001_schema.sql + 0001_brasa_blend.sql para carregar o cardápio real.",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();

    const { data: tenant, error: tenantError } = await supabase
      .from("tenants")
      .select("*")
      .eq("slug", slug)
      .in("status", ["active", "trial"])
      .maybeSingle();

    if (tenantError) {
      return {
        status: "error",
        message: `Erro ao consultar a hamburgueria: ${tenantError.message}`,
      };
    }

    if (!tenant) {
      return { status: "not_found" };
    }

    const [planResponse, categoriesResponse, itemsResponse] = await Promise.all([
      supabase
        .from("plans")
        .select("has_3d_viewer")
        .eq("id", tenant.plan_id)
        .maybeSingle(),
      supabase
        .from("categories")
        .select("*")
        .eq("tenant_id", tenant.id)
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("menu_items")
        .select("*")
        .eq("tenant_id", tenant.id)
        .eq("is_available", true)
        .order("sort_order", { ascending: true }),
    ]);

    if (categoriesResponse.error || itemsResponse.error) {
      return {
        status: "error",
        message:
          categoriesResponse.error?.message ??
          itemsResponse.error?.message ??
          "Não foi possível carregar os itens do cardápio.",
      };
    }

    const items: PublicMenuItem[] = (itemsResponse.data ?? []).map((item) => ({
      ...item,
      layers_3d: normalizeBurgerLayers(item.layers_3d),
    }));

    return {
      status: "ok",
      data: {
        tenant,
        openingHours: parseOpeningHours(tenant.opening_hours),
        has3DViewer: planResponse.data?.has_3d_viewer ?? true,
        categories: categoriesResponse.data ?? [],
        items,
      },
    };
  } catch (err) {
    return {
      status: "error",
      message:
        err instanceof Error
          ? err.message
          : "Erro inesperado ao carregar o cardápio.",
    };
  }
}
