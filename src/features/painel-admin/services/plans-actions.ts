"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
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

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("plans")
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description,
      price_cents: parsed.data.priceCents,
      max_items: parsed.data.maxItems,
      has_3d_viewer: parsed.data.has3dViewer,
      is_active: parsed.data.isActive,
      sort_order: parsed.data.sortOrder,
    })
    .select("id")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message.includes("duplicate")
        ? `Já existe um plano com o slug "${parsed.data.slug}".`
        : `Não foi possível criar o plano: ${error?.message ?? "erro desconhecido"}`,
    };
  }

  revalidatePlanPaths();
  return { ok: true, data: { id: data.id }, message: "Plano criado com sucesso." };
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

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("plans")
    .update({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description,
      price_cents: parsed.data.priceCents,
      max_items: parsed.data.maxItems,
      has_3d_viewer: parsed.data.has3dViewer,
      is_active: parsed.data.isActive,
      sort_order: parsed.data.sortOrder,
    })
    .eq("id", planId);

  if (error) {
    return {
      ok: false,
      error: `Erro ao atualizar plano: ${error.message}`,
    };
  }

  revalidatePlanPaths();
  return { ok: true, data: undefined, message: "Plano atualizado." };
}
