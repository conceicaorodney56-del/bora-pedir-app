"use server";

import { revalidatePath } from "next/cache";
import type { BurgerLayerId } from "@/features/visualizador-3d";
import { requireOwner } from "@/lib/auth/guards";
import { getReadyD1Database } from "@/lib/db";
import { getDemoStore } from "@/lib/db/demo-store";
import { boolToInt, newId, nowIso } from "@/lib/db/helpers";
import { formatZodError } from "@/lib/validation";
import type { ActionResult } from "@/types/domain";
import { itemLayersSchema, menuItemSchema } from "../schemas";

export interface MenuItemPayload {
  name: string;
  description: string;
  categoryId: string | null;
  priceCents: number;
  imageUrl: string | null;
  isAvailable: boolean;
  isFeatured: boolean;
  has3d: boolean;
  layers3d: BurgerLayerId[];
  sortOrder: number;
}

function revalidateMenuPaths(slug: string) {
  revalidatePath("/painel");
  revalidatePath("/painel/itens");
  revalidatePath("/painel/montador");
  revalidatePath(`/${slug}`);
}

export async function createMenuItemAction(
  payload: MenuItemPayload,
): Promise<ActionResult<{ id: string }>> {
  const { tenant, plan } = await requireOwner();
  const parsed = menuItemSchema.safeParse(payload);

  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const db = await getReadyD1Database();
  const id = newId();
  const now = nowIso();

  if (!db) {
    const store = getDemoStore();
    const count = store.items.filter((i) => i.tenant_id === tenant.id).length;
    if (count >= plan.max_items) {
      return {
        ok: false,
        error: `Limite do plano ${plan.name} atingido (${plan.max_items} itens).`,
      };
    }
    store.items.push({
      id,
      tenant_id: tenant.id,
      category_id: parsed.data.categoryId,
      name: parsed.data.name,
      description: parsed.data.description,
      price_cents: parsed.data.priceCents,
      image_url: parsed.data.imageUrl,
      is_available: parsed.data.isAvailable,
      is_featured: parsed.data.isFeatured,
      has_3d: plan.has_3d_viewer ? parsed.data.has3d : false,
      layers_3d: parsed.data.layers3d,
      sort_order: parsed.data.sortOrder,
      created_at: now,
      updated_at: now,
    });
    revalidateMenuPaths(tenant.slug);
    return { ok: true, data: { id }, message: "Item criado (modo demonstração)." };
  }

  const countRow = await db
    .prepare("SELECT COUNT(*) as total FROM menu_items WHERE tenant_id = ?")
    .bind(tenant.id)
    .first<{ total: number }>();

  if ((countRow?.total ?? 0) >= plan.max_items) {
    return {
      ok: false,
      error: `Limite do plano ${plan.name} atingido (${plan.max_items} itens). Remova um item ou solicite upgrade ao administrador.`,
    };
  }

  try {
    await db
      .prepare(
        `INSERT INTO menu_items (
          id, tenant_id, category_id, name, description, price_cents,
          image_url, is_available, is_featured, has_3d, layers_3d, sort_order,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        id,
        tenant.id,
        parsed.data.categoryId,
        parsed.data.name,
        parsed.data.description,
        parsed.data.priceCents,
        parsed.data.imageUrl,
        boolToInt(parsed.data.isAvailable),
        boolToInt(parsed.data.isFeatured),
        boolToInt(plan.has_3d_viewer ? parsed.data.has3d : false),
        JSON.stringify(parsed.data.layers3d),
        parsed.data.sortOrder,
        now,
        now,
      )
      .run();
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Não foi possível cadastrar o item.",
    };
  }

  revalidateMenuPaths(tenant.slug);
  return { ok: true, data: { id }, message: "Item criado com sucesso." };
}

export async function updateMenuItemAction(
  itemId: string,
  payload: MenuItemPayload,
): Promise<ActionResult> {
  const { tenant, plan } = await requireOwner();
  const parsed = menuItemSchema.safeParse(payload);

  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const db = await getReadyD1Database();
  if (!db) {
    const item = getDemoStore().items.find(
      (i) => i.id === itemId && i.tenant_id === tenant.id,
    );
    if (!item) return { ok: false, error: "Item não encontrado." };
    Object.assign(item, {
      category_id: parsed.data.categoryId,
      name: parsed.data.name,
      description: parsed.data.description,
      price_cents: parsed.data.priceCents,
      image_url: parsed.data.imageUrl,
      is_available: parsed.data.isAvailable,
      is_featured: parsed.data.isFeatured,
      has_3d: plan.has_3d_viewer ? parsed.data.has3d : false,
      layers_3d: parsed.data.layers3d,
      sort_order: parsed.data.sortOrder,
      updated_at: nowIso(),
    });
    revalidateMenuPaths(tenant.slug);
    return { ok: true, data: undefined, message: "Item atualizado." };
  }

  try {
    await db
      .prepare(
        `UPDATE menu_items SET
          category_id = ?, name = ?, description = ?, price_cents = ?,
          image_url = ?, is_available = ?, is_featured = ?, has_3d = ?,
          layers_3d = ?, sort_order = ?, updated_at = ?
         WHERE id = ? AND tenant_id = ?`,
      )
      .bind(
        parsed.data.categoryId,
        parsed.data.name,
        parsed.data.description,
        parsed.data.priceCents,
        parsed.data.imageUrl,
        boolToInt(parsed.data.isAvailable),
        boolToInt(parsed.data.isFeatured),
        boolToInt(plan.has_3d_viewer ? parsed.data.has3d : false),
        JSON.stringify(parsed.data.layers3d),
        parsed.data.sortOrder,
        nowIso(),
        itemId,
        tenant.id,
      )
      .run();
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erro ao atualizar item.",
    };
  }

  revalidateMenuPaths(tenant.slug);
  return { ok: true, data: undefined, message: "Item atualizado." };
}

export async function toggleMenuItemAvailabilityAction(
  itemId: string,
  isAvailable: boolean,
): Promise<ActionResult> {
  const { tenant } = await requireOwner();
  const db = await getReadyD1Database();
  if (!db) {
    const item = getDemoStore().items.find(
      (i) => i.id === itemId && i.tenant_id === tenant.id,
    );
    if (item) {
      item.is_available = isAvailable;
      item.updated_at = nowIso();
    }
    revalidateMenuPaths(tenant.slug);
    return {
      ok: true,
      data: undefined,
      message: isAvailable ? "Item visível no cardápio." : "Item ocultado.",
    };
  }

  await db
    .prepare(
      "UPDATE menu_items SET is_available = ?, updated_at = ? WHERE id = ? AND tenant_id = ?",
    )
    .bind(boolToInt(isAvailable), nowIso(), itemId, tenant.id)
    .run();

  revalidateMenuPaths(tenant.slug);
  return {
    ok: true,
    data: undefined,
    message: isAvailable
      ? "Item visível no cardápio."
      : "Item ocultado do cardápio.",
  };
}

export async function deleteMenuItemAction(itemId: string): Promise<ActionResult> {
  const { tenant } = await requireOwner();
  const db = await getReadyD1Database();
  if (!db) {
    const store = getDemoStore();
    store.items = store.items.filter(
      (i) => !(i.id === itemId && i.tenant_id === tenant.id),
    );
    revalidateMenuPaths(tenant.slug);
    return { ok: true, data: undefined, message: "Item excluído." };
  }

  await db
    .prepare("DELETE FROM menu_items WHERE id = ? AND tenant_id = ?")
    .bind(itemId, tenant.id)
    .run();

  revalidateMenuPaths(tenant.slug);
  return { ok: true, data: undefined, message: "Item excluído." };
}

export async function saveItemLayers3DAction(input: {
  itemId: string;
  has3d: boolean;
  layers3d: BurgerLayerId[];
}): Promise<ActionResult> {
  const { tenant, plan } = await requireOwner();
  if (!plan.has_3d_viewer) {
    return {
      ok: false,
      error: "Seu plano atual não inclui o visualizador 3D.",
    };
  }

  const parsed = itemLayersSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const db = await getReadyD1Database();
  if (!db) {
    const item = getDemoStore().items.find(
      (i) => i.id === parsed.data.itemId && i.tenant_id === tenant.id,
    );
    if (item) {
      item.has_3d = parsed.data.has3d && parsed.data.layers3d.length > 0;
      item.layers_3d = parsed.data.layers3d;
      item.updated_at = nowIso();
    }
    revalidateMenuPaths(tenant.slug);
    return { ok: true, data: undefined, message: "Camadas 3D salvas no item." };
  }

  await db
    .prepare(
      "UPDATE menu_items SET has_3d = ?, layers_3d = ?, updated_at = ? WHERE id = ? AND tenant_id = ?",
    )
    .bind(
      boolToInt(parsed.data.has3d && parsed.data.layers3d.length > 0),
      JSON.stringify(parsed.data.layers3d),
      nowIso(),
      parsed.data.itemId,
      tenant.id,
    )
    .run();

  revalidateMenuPaths(tenant.slug);
  return { ok: true, data: undefined, message: "Camadas 3D salvas no item." };
}
