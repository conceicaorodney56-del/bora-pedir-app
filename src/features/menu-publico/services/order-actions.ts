"use server";

import { hasPublicSupabaseEnv } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatZodError } from "@/lib/validation";
import type { ActionResult } from "@/types/domain";
import { recordOrderSchema } from "../schemas";

export interface RecordWhatsappOrderInput {
  tenantId: string;
  totalCents: number;
  itemsCount: number;
  deliveryType: "delivery" | "pickup";
}

export async function recordWhatsappOrderAction(
  input: RecordWhatsappOrderInput,
): Promise<ActionResult<{ id: string }>> {
  const parsed = recordOrderSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  if (!hasPublicSupabaseEnv()) {
    return { ok: false, error: "Supabase não configurado." };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("whatsapp_orders")
      .insert({
        tenant_id: parsed.data.tenantId,
        total_cents: parsed.data.totalCents,
        items_count: parsed.data.itemsCount,
        delivery_type: parsed.data.deliveryType,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? "Não foi possível registrar o pedido.",
      };
    }

    return { ok: true, data: { id: data.id } };
  } catch {
    return { ok: false, error: "Erro ao registrar métrica do pedido." };
  }
}
