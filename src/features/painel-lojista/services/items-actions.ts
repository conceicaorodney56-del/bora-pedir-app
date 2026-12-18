"use server";

import { revalidatePath } from "next/cache";
import type { BurgerLayerId } from "@/features/visualizador-3d";
import { requireOwner } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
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

  const supabase = await createServerSupabaseClient();
  const { count, error: countError } = await supabase
    .from("menu_items")
    .select("id", { count: "exact", head: true })
    .eq("tenant_id", tenant.id);

  if (countError) {
    return { ok: false, error: "Não foi possível verificar o limite do seu plano." };
  }

  if ((count ?? 0) >= plan.max_items) {
    return {
      ok: false,
      error: `Limite do plano ${plan.name} atingido (${plan.max_items} itens). Remova um item ou solicite upgrade ao administrador.`,
    };
  }

  const { data, error } = await supabase
    .from("menu_items")
    .insert({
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
    })
    .select("id")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "Não foi possível cadastrar o item.",
    };
  }

  revalidateMenuPaths(tenant.slug);
  return { ok: true, data: { id: data.id }, message: "Item criado com sucesso." };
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

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("menu_items")
    .update({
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
    })
    .eq("id", itemId)
    .eq("tenant_id", tenant.id);

  if (error) {
    return { ok: false, error: `Erro ao atualizar item: ${error.message}` };
  }

  revalidateMenuPaths(tenant.slug);
  return { ok: true, data: undefined, message: "Item atualizado." };
}

export async function toggleMenuItemAvailabilityAction(
  itemId: string,
  isAvailable: boolean,
): Promise<ActionResult> {
  const { tenant } = await requireOwner();
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("menu_items")
    .update({ is_available: isAvailable })
    .eq("id", itemId)
    .eq("tenant_id", tenant.id);

  if (error) {
    return { ok: false, error: `Erro ao alterar visibilidade: ${error.message}` };
  }

  revalidateMenuPaths(tenant.slug);
  return {
    ok: true,
    data: undefined,
    message: isAvailable ? "Item visível no cardápio." : "Item ocultado do cardápio.",
  };
}

export async function deleteMenuItemAction(itemId: string): Promise<ActionResult> {
  const { tenant } = await requireOwner();
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("menu_items")
    .delete()
    .eq("id", itemId)
    .eq("tenant_id", tenant.id);

  if (error) {
    return { ok: false, error: `Erro ao excluir item: ${error.message}` };
  }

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

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("menu_items")
    .update({
      has_3d: parsed.data.has3d && parsed.data.layers3d.length > 0,
      layers_3d: parsed.data.layers3d,
    })
    .eq("id", parsed.data.itemId)
    .eq("tenant_id", tenant.id);

  if (error) {
    return { ok: false, error: `Erro ao salvar camadas 3D: ${error.message}` };
  }

  revalidateMenuPaths(tenant.slug);
  return { ok: true, data: undefined, message: "Camadas 3D salvas no item." };
}
