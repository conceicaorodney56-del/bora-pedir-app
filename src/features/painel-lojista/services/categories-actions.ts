"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth/guards";
import { getReadyD1Database } from "@/lib/db";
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
  if (!db) {
    return { ok: false, error: "Banco Cloudflare D1 não vinculado." };
  }

  const id = newId();
  const now = nowIso();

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
    return { ok: false, error: "Banco Cloudflare D1 não vinculado." };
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
    return { ok: false, error: "Banco Cloudflare D1 não vinculado." };
  }

  await db
    .prepare("DELETE FROM categories WHERE id = ? AND tenant_id = ?")
    .bind(categoryId, tenant.id)
    .run();

  revalidateCategoryPaths(tenant.slug);
  return { ok: true, data: undefined, message: "Categoria excluída." };
}
