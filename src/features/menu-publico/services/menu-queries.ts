import "server-only";

import { normalizeBurgerLayers } from "@/features/visualizador-3d";
import { getReadyD1Database } from "@/lib/db";
import { getDemoStore } from "@/lib/db/demo-store";
import {
  mapCategoryRow,
  mapMenuItemRow,
  mapTenantRow,
  toBool,
  type D1CategoryRow,
  type D1MenuItemRow,
  type D1TenantRow,
} from "@/lib/db/helpers";
import type { PublicMenuItem, PublicMenuResult } from "../types";

export async function getPublicMenuBySlug(rawSlug: string): Promise<PublicMenuResult> {
  const slug = rawSlug.trim().toLowerCase();
  if (!slug) {
    return { status: "not_found" };
  }

  try {
    const db = await getReadyD1Database();
    if (!db) {
      const store = getDemoStore();
      const tenant = store.tenants.find(
        (t) =>
          t.slug === slug && (t.status === "active" || t.status === "trial"),
      );
      if (!tenant) return { status: "not_found" };

      const plan = store.plans.find((p) => p.id === tenant.plan_id);
      const categories = store.categories
        .filter((c) => c.tenant_id === tenant.id && c.is_active)
        .sort((a, b) => a.sort_order - b.sort_order);
      const items: PublicMenuItem[] = store.items
        .filter((i) => i.tenant_id === tenant.id && i.is_available)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((item) => ({
          ...item,
          layers_3d: normalizeBurgerLayers(item.layers_3d),
        }));

      return {
        status: "ok",
        data: {
          tenant,
          openingHours: tenant.opening_hours,
          has3DViewer: plan?.has_3d_viewer ?? true,
          categories,
          items,
        },
      };
    }

    const tenantRow = await db
      .prepare(
        "SELECT * FROM tenants WHERE slug = ? AND status IN ('active', 'trial') LIMIT 1",
      )
      .bind(slug)
      .first<D1TenantRow>();

    if (!tenantRow) {
      return { status: "not_found" };
    }

    const [planRow, categoriesRes, itemsRes] = await Promise.all([
      db
        .prepare("SELECT has_3d_viewer FROM plans WHERE id = ? LIMIT 1")
        .bind(tenantRow.plan_id)
        .first<{ has_3d_viewer: number }>(),
      db
        .prepare(
          "SELECT * FROM categories WHERE tenant_id = ? AND is_active = 1 ORDER BY sort_order ASC",
        )
        .bind(tenantRow.id)
        .all<D1CategoryRow>(),
      db
        .prepare(
          "SELECT * FROM menu_items WHERE tenant_id = ? AND is_available = 1 ORDER BY sort_order ASC",
        )
        .bind(tenantRow.id)
        .all<D1MenuItemRow>(),
    ]);

    const tenant = mapTenantRow(tenantRow);
    const categories = (categoriesRes.results ?? []).map(mapCategoryRow);
    const items: PublicMenuItem[] = (itemsRes.results ?? []).map((row) => {
      const mapped = mapMenuItemRow(row);
      return {
        ...mapped,
        layers_3d: normalizeBurgerLayers(mapped.layers_3d),
      };
    });

    return {
      status: "ok",
      data: {
        tenant,
        openingHours: tenant.opening_hours,
        has3DViewer: planRow ? toBool(planRow.has_3d_viewer) : true,
        categories,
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
