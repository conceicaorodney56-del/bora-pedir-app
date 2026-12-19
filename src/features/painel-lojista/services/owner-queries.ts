import "server-only";

import { normalizeBurgerLayers } from "@/features/visualizador-3d";
import { getReadyD1Database } from "@/lib/db";
import {
  mapCategoryRow,
  mapMenuItemRow,
  parseOpeningHoursJson,
  toBool,
  type D1CategoryRow,
  type D1MenuItemRow,
} from "@/lib/db/helpers";
import type { OpeningHoursMap } from "@/types/domain";
import type { OwnerCategory, OwnerMenuItem, OwnerOverviewStats } from "../types";

export function parseStoreOpeningHours(raw: unknown): OpeningHoursMap {
  return parseOpeningHoursJson(raw);
}

export async function getOwnerItemCount(tenantId: string): Promise<number> {
  const db = await getReadyD1Database();
  if (!db) return 0;

  const row = await db
    .prepare("SELECT COUNT(*) as total FROM menu_items WHERE tenant_id = ?")
    .bind(tenantId)
    .first<{ total: number }>();

  return row?.total ?? 0;
}

export async function getOwnerOverviewStats(
  tenantId: string,
): Promise<OwnerOverviewStats> {
  const db = await getReadyD1Database();
  if (!db) {
    return {
      totalItems: 0,
      availableItems: 0,
      itemsWith3D: 0,
      totalCategories: 0,
      whatsappOrdersCount: 0,
    };
  }

  const [itemsRes, categoriesRow, ordersRow] = await Promise.all([
    db
      .prepare("SELECT is_available, has_3d FROM menu_items WHERE tenant_id = ?")
      .bind(tenantId)
      .all<{ is_available: number; has_3d: number }>(),
    db
      .prepare("SELECT COUNT(*) as total FROM categories WHERE tenant_id = ?")
      .bind(tenantId)
      .first<{ total: number }>(),
    db
      .prepare(
        "SELECT COUNT(*) as total FROM whatsapp_orders WHERE tenant_id = ?",
      )
      .bind(tenantId)
      .first<{ total: number }>(),
  ]);

  const rows = itemsRes.results ?? [];
  return {
    totalItems: rows.length,
    availableItems: rows.filter((r) => toBool(r.is_available)).length,
    itemsWith3D: rows.filter((r) => toBool(r.has_3d)).length,
    totalCategories: categoriesRow?.total ?? 0,
    whatsappOrdersCount: ordersRow?.total ?? 0,
  };
}

export async function getOwnerCategories(
  tenantId: string,
): Promise<OwnerCategory[]> {
  const db = await getReadyD1Database();
  if (!db) return [];

  const { results } = await db
    .prepare(
      "SELECT * FROM categories WHERE tenant_id = ? ORDER BY sort_order ASC, created_at ASC",
    )
    .bind(tenantId)
    .all<D1CategoryRow>();

  return (results ?? []).map(mapCategoryRow);
}

export async function getOwnerItems(tenantId: string): Promise<OwnerMenuItem[]> {
  const db = await getReadyD1Database();
  if (!db) return [];

  const { results } = await db
    .prepare(
      "SELECT * FROM menu_items WHERE tenant_id = ? ORDER BY sort_order ASC, created_at DESC",
    )
    .bind(tenantId)
    .all<D1MenuItemRow>();

  return (results ?? []).map((row) => {
    const mapped = mapMenuItemRow(row);
    return {
      ...mapped,
      layers_3d: normalizeBurgerLayers(mapped.layers_3d),
    };
  });
}
