"use server";

import { getReadyD1Database } from "@/lib/db";
import { getDemoStore } from "@/lib/db/demo-store";
import { newId, nowIso } from "@/lib/db/helpers";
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

  try {
    const db = await getReadyD1Database();
    const id = newId();
    const createdAt = nowIso();

    if (!db) {
      getDemoStore().orders.push({
        id,
        tenant_id: parsed.data.tenantId,
        total_cents: parsed.data.totalCents,
        items_count: parsed.data.itemsCount,
        delivery_type: parsed.data.deliveryType,
        created_at: createdAt,
      });
      return { ok: true, data: { id } };
    }

    const activeTenant = await db
      .prepare(
        "SELECT id FROM tenants WHERE id = ? AND status IN ('active', 'trial') LIMIT 1",
      )
      .bind(parsed.data.tenantId)
      .first<{ id: string }>();

    if (!activeTenant) {
      return { ok: false, error: "Loja inativa ou não encontrada." };
    }

    await db
      .prepare(
        `INSERT INTO whatsapp_orders (id, tenant_id, total_cents, items_count, delivery_type, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        id,
        parsed.data.tenantId,
        parsed.data.totalCents,
        parsed.data.itemsCount,
        parsed.data.deliveryType,
        createdAt,
      )
      .run();

    return { ok: true, data: { id } };
  } catch {
    return { ok: false, error: "Erro ao registrar métrica do pedido." };
  }
}
