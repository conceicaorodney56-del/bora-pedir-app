"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { getReadyD1Database } from "@/lib/db";
import { getDemoStore } from "@/lib/db/demo-store";
import { boolToInt, newId, nowIso } from "@/lib/db/helpers";
import { formatZodError } from "@/lib/validation";
import type { ActionResult } from "@/types/domain";
import { planSchema } from "../schemas";

export interface PlanPayload {
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  maxItems: number;
  has3dViewer: boolean;
  isActive: boolean;
  sortOrder: number;
}

function revalidatePlanPaths() {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/planos");
  revalidatePath("/admin/lojas");
}

export async function createPlanAction(
  payload: PlanPayload,
): Promise<ActionResult<{ id: string }>> {
  await requireSuperAdmin();

  const parsed = planSchema.safeParse(payload);
  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const db = await getReadyD1Database();
  const id = newId();
  const now = nowIso();

  if (!db) {
    const store = getDemoStore();
    if (store.plans.some((p) => p.slug === parsed.data.slug)) {
      return {
        ok: false,
        error: `Já existe um plano com o slug "${parsed.data.slug}".`,
      };
    }
    store.plans.push({
      id,
      slug: parsed.data.slug,
      name: parsed.data.name,
      description: parsed.data.description,
      price_cents: parsed.data.priceCents,
      max_items: parsed.data.maxItems,
      has_3d_viewer: parsed.data.has3dViewer,
      is_active: parsed.data.isActive,
      sort_order: parsed.data.sortOrder,
      created_at: now,
      updated_at: now,
    });
    revalidatePlanPaths();
    return { ok: true, data: { id }, message: "Plano criado (modo demonstração)." };
  }

  try {
    await db
      .prepare(
        `INSERT INTO plans (
          id, slug, name, description, price_cents, max_items,
          has_3d_viewer, is_active, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        id,
        parsed.data.slug,
        parsed.data.name,
        parsed.data.description,
        parsed.data.priceCents,
        parsed.data.maxItems,
        boolToInt(parsed.data.has3dViewer),
        boolToInt(parsed.data.isActive),
        parsed.data.sortOrder,
        now,
        now,
      )
      .run();
  } catch (err) {
    const detail = err instanceof Error ? err.message : "";
    return {
      ok: false,
      error: detail.includes("UNIQUE")
        ? `Já existe um plano com o slug "${parsed.data.slug}".`
        : `Não foi possível criar o plano: ${detail || "erro desconhecido"}`,
    };
  }

  revalidatePlanPaths();
  return { ok: true, data: { id }, message: "Plano criado com sucesso." };
}

export async function updatePlanAction(
  planId: string,
  payload: PlanPayload,
): Promise<ActionResult> {
  await requireSuperAdmin();

  const parsed = planSchema.safeParse(payload);
  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const db = await getReadyD1Database();
  if (!db) {
    const plan = getDemoStore().plans.find((p) => p.id === planId);
    if (plan) {
      Object.assign(plan, {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        price_cents: parsed.data.priceCents,
        max_items: parsed.data.maxItems,
        has_3d_viewer: parsed.data.has3dViewer,
        is_active: parsed.data.isActive,
        sort_order: parsed.data.sortOrder,
        updated_at: nowIso(),
      });
    }
    revalidatePlanPaths();
    return { ok: true, data: undefined, message: "Plano atualizado." };
  }

  try {
    await db
      .prepare(
        `UPDATE plans SET
          name = ?, slug = ?, description = ?, price_cents = ?,
          max_items = ?, has_3d_viewer = ?, is_active = ?, sort_order = ?,
          updated_at = ?
         WHERE id = ?`,
      )
      .bind(
        parsed.data.name,
        parsed.data.slug,
        parsed.data.description,
        parsed.data.priceCents,
        parsed.data.maxItems,
        boolToInt(parsed.data.has3dViewer),
        boolToInt(parsed.data.isActive),
        parsed.data.sortOrder,
        nowIso(),
        planId,
      )
      .run();
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Erro ao atualizar plano: ${err.message}`
          : "Erro ao atualizar plano.",
    };
  }

  revalidatePlanPaths();
  return { ok: true, data: undefined, message: "Plano atualizado." };
}
