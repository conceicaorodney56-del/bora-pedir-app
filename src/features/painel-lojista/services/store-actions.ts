"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/auth/guards";
import { getReadyD1Database } from "@/lib/db";
import { boolToInt, nowIso } from "@/lib/db/helpers";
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

  const db = await getReadyD1Database();
  if (!db) {
    return { ok: false, error: "Banco Cloudflare D1 não vinculado." };
  }

  await db
    .prepare(
      `UPDATE tenants SET
        name = ?, tagline = ?, whatsapp = ?, logo_url = ?,
        primary_color = ?, accent_color = ?, address = ?,
        delivery_enabled = ?, pickup_enabled = ?, delivery_fee_cents = ?,
        min_order_cents = ?, estimated_time_min = ?, opening_hours = ?,
        updated_at = ?
       WHERE id = ?`,
    )
    .bind(
      parsed.data.name,
      parsed.data.tagline,
      sanitizeWhatsappNumber(parsed.data.whatsapp),
      parsed.data.logoUrl,
      parsed.data.primaryColor,
      parsed.data.accentColor,
      parsed.data.address,
      boolToInt(parsed.data.deliveryEnabled),
      boolToInt(parsed.data.pickupEnabled),
      parsed.data.deliveryFeeCents,
      parsed.data.minOrderCents,
      parsed.data.estimatedTimeMin,
      JSON.stringify(parsed.data.openingHours),
      nowIso(),
      tenant.id,
    )
    .run();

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
