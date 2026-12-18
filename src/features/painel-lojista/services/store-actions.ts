"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatZodError } from "@/lib/validation";
import { sanitizeWhatsappNumber } from "@/lib/whatsapp";
import type { ActionResult, OpeningHoursMap } from "@/types/domain";
import { storeSettingsSchema } from "../schemas";

export interface StoreSettingsPayload {
  name: string;
  tagline: string;
  whatsapp: string;
  logoUrl: string | null;
  primaryColor: string;
  accentColor: string;
  address: string;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  deliveryFeeCents: number;
  minOrderCents: number;
  estimatedTimeMin: number;
  openingHours: OpeningHoursMap;
}

export async function updateStoreSettingsAction(
  payload: StoreSettingsPayload,
): Promise<ActionResult> {
  const { tenant } = await requireOwner();
  const parsed = storeSettingsSchema.safeParse(payload);

  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("tenants")
    .update({
      name: parsed.data.name,
      tagline: parsed.data.tagline,
      whatsapp: sanitizeWhatsappNumber(parsed.data.whatsapp),
      logo_url: parsed.data.logoUrl,
      primary_color: parsed.data.primaryColor,
      accent_color: parsed.data.accentColor,
      address: parsed.data.address,
      delivery_enabled: parsed.data.deliveryEnabled,
      pickup_enabled: parsed.data.pickupEnabled,
      delivery_fee_cents: parsed.data.deliveryFeeCents,
      min_order_cents: parsed.data.minOrderCents,
      estimated_time_min: parsed.data.estimatedTimeMin,
      opening_hours: parsed.data.openingHours,
    })
    .eq("id", tenant.id);

  if (error) {
    return {
      ok: false,
      error: `Erro ao salvar configurações da loja: ${error.message}`,
    };
  }

  revalidatePath("/painel");
  revalidatePath("/painel/loja");
  revalidatePath("/painel/compartilhar");
  revalidatePath(`/${tenant.slug}`);

  return {
    ok: true,
    data: undefined,
    message: "Configurações da loja salvas com sucesso.",
  };
}
