"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth/guards";
import { getReadyD1Database } from "@/lib/db";
import { getDemoStore } from "@/lib/db/demo-store";
import { boolToInt, newId, nowIso } from "@/lib/db/helpers";
import { formatZodError } from "@/lib/validation";
import type { ActionResult } from "@/types/domain";
import { categorySchema } from "../schemas";

export interface CategoryPayload {
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

function revalidateCategoryPaths(slug: string) {
  revalidatePath("/painel");
  revalidatePath("/painel/categorias");
  revalidatePath("/painel/itens");
  revalidatePath(`/${slug}`);
}

export async function createCategoryAction(
  payload: CategoryPayload,
): Promise<ActionResult<{ id: string }>> {
  const { tenant } = await requireOwner();
  const parsed = categorySchema.safeParse(payload);

  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const db = await getReadyD1Database();
  const id = newId();
  const now = nowIso();

  if (!db) {
    getDemoStore().categories.push({
      id,
      tenant_id: tenant.id,
      name: parsed.data.name,
      description: parsed.data.description,
      sort_order: parsed.data.sortOrder,
      is_active: parsed.data.isActive,
      created_at: now,
      updated_at: now,
    });
    revalidateCategoryPaths(tenant.slug);
    return { ok: true, data: { id }, message: "Categoria criada." };
  }

  await db
    .prepare(
      `INSERT INTO categories (id, tenant_id, name, description, sort_order, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      tenant.id,
      parsed.data.name,
      parsed.data.description,
      parsed.data.sortOrder,
      boolToInt(parsed.data.isActive),
      now,
      now,
    )
    .run();

  revalidateCategoryPaths(tenant.slug);
  return { ok: true, data: { id }, message: "Categoria criada." };
}

export async function updateCategoryAction(
  categoryId: string,
  payload: CategoryPayload,
): Promise<ActionResult> {
  const { tenant } = await requireOwner();
  const parsed = categorySchema.safeParse(payload);

  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const db = await getReadyD1Database();
  if (!db) {
    const category = getDemoStore().categories.find(
      (c) => c.id === categoryId && c.tenant_id === tenant.id,
    );
    if (category) {
      Object.assign(category, {
        name: parsed.data.name,
        description: parsed.data.description,
        sort_order: parsed.data.sortOrder,
        is_active: parsed.data.isActive,
        updated_at: nowIso(),
      });
    }
    revalidateCategoryPaths(tenant.slug);
    return { ok: true, data: undefined, message: "Categoria atualizada." };
  }

  await db
    .prepare(
      `UPDATE categories
       SET name = ?, description = ?, sort_order = ?, is_active = ?, updated_at = ?
       WHERE id = ? AND tenant_id = ?`,
    )
    .bind(
      parsed.data.name,
      parsed.data.description,
      parsed.data.sortOrder,
      boolToInt(parsed.data.isActive),
      nowIso(),
      categoryId,
      tenant.id,
    )
    .run();

  revalidateCategoryPaths(tenant.slug);
  return { ok: true, data: undefined, message: "Categoria atualizada." };
}

export async function deleteCategoryAction(
  categoryId: string,
): Promise<ActionResult> {
  const { tenant } = await requireOwner();
  const db = await getReadyD1Database();
  if (!db) {
    const store = getDemoStore();
    store.categories = store.categories.filter(
      (c) => !(c.id === categoryId && c.tenant_id === tenant.id),
    );
    revalidateCategoryPaths(tenant.slug);
    return { ok: true, data: undefined, message: "Categoria excluída." };
  }

  await db
    .prepare("DELETE FROM categories WHERE id = ? AND tenant_id = ?")
    .bind(categoryId, tenant.id)
    .run();

  revalidateCategoryPaths(tenant.slug);
  return { ok: true, data: undefined, message: "Categoria excluída." };
}
