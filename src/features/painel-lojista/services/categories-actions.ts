"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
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

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("categories")
    .insert({
      tenant_id: tenant.id,
      name: parsed.data.name,
      description: parsed.data.description,
      sort_order: parsed.data.sortOrder,
      is_active: parsed.data.isActive,
    })
    .select("id")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "Não foi possível criar a categoria.",
    };
  }

  revalidateCategoryPaths(tenant.slug);
  return { ok: true, data: { id: data.id }, message: "Categoria criada." };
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

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("categories")
    .update({
      name: parsed.data.name,
      description: parsed.data.description,
      sort_order: parsed.data.sortOrder,
      is_active: parsed.data.isActive,
    })
    .eq("id", categoryId)
    .eq("tenant_id", tenant.id);

  if (error) {
    return { ok: false, error: `Erro ao atualizar categoria: ${error.message}` };
  }

  revalidateCategoryPaths(tenant.slug);
  return { ok: true, data: undefined, message: "Categoria atualizada." };
}

export async function deleteCategoryAction(
  categoryId: string,
): Promise<ActionResult> {
  const { tenant } = await requireOwner();
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", categoryId)
    .eq("tenant_id", tenant.id);

  if (error) {
    return { ok: false, error: `Erro ao excluir categoria: ${error.message}` };
  }

  revalidateCategoryPaths(tenant.slug);
  return { ok: true, data: undefined, message: "Categoria excluída." };
}
