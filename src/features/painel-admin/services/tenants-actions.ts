"use server";

import { revalidatePath } from "next/cache";
import { hashPassword } from "@/lib/auth/crypto";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { getReadyD1Database } from "@/lib/db";
import { getDemoStore, updateDemoTenantSettings } from "@/lib/db/demo-store";
import { newId, nowIso } from "@/lib/db/helpers";
import { formatZodError } from "@/lib/validation";
import { sanitizeWhatsappNumber } from "@/lib/whatsapp";
import type { ActionResult, TenantStatus } from "@/types/domain";
import {
  createTenantWithOwnerSchema,
  updateTenantPlanStatusSchema,
} from "../schemas";

export interface CreateTenantWithOwnerInput {
  storeName: string;
  slug: string;
  whatsapp: string;
  planId: string;
  status: TenantStatus;
  ownerName: string;
  ownerEmail: string;
  ownerPassword: string;
}

export async function createTenantWithOwnerAction(
  input: CreateTenantWithOwnerInput,
): Promise<ActionResult<{ tenantId: string; slug: string }>> {
  await requireSuperAdmin();

  const parsed = createTenantWithOwnerSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const db = await getReadyD1Database();
  const data = parsed.data;
  const tenantId = newId();
  const ownerId = newId();
  const now = nowIso();

  if (!db) {
    const store = getDemoStore();
    if (store.tenants.some((t) => t.slug === data.slug)) {
      return {
        ok: false,
        error: `O slug "${data.slug}" já está em uso.`,
        fieldErrors: { slug: ["Escolha outro slug disponível."] },
      };
    }
    store.tenants.unshift({
      id: tenantId,
      slug: data.slug,
      name: data.storeName,
      tagline: "",
      whatsapp: sanitizeWhatsappNumber(data.whatsapp),
      logo_url: null,
      primary_color: "#E85D2A",
      accent_color: "#F5A623",
      opening_hours: {},
      delivery_enabled: true,
      pickup_enabled: true,
      delivery_fee_cents: 0,
      min_order_cents: 0,
      estimated_time_min: 35,
      address: "",
      plan_id: data.planId,
      status: data.status,
      created_at: now,
      updated_at: now,
    });
    store.profiles.push({
      id: ownerId,
      email: data.ownerEmail,
      full_name: data.ownerName,
      role: "owner",
      tenant_id: tenantId,
      created_at: now,
      updated_at: now,
    });
    revalidatePath("/admin");
    revalidatePath("/admin/lojas");
    revalidatePath(`/${data.slug}`);
    return {
      ok: true,
      data: { tenantId, slug: data.slug },
      message: `Loja "${data.storeName}" criada (modo demonstração).`,
    };
  }

  const [existingSlug, existingEmail] = await Promise.all([
    db
      .prepare("SELECT id FROM tenants WHERE slug = ? LIMIT 1")
      .bind(data.slug)
      .first<{ id: string }>(),
    db
      .prepare("SELECT id FROM users WHERE email = ? LIMIT 1")
      .bind(data.ownerEmail)
      .first<{ id: string }>(),
  ]);

  if (existingSlug) {
    return {
      ok: false,
      error: `O slug "${data.slug}" já está em uso por outra loja.`,
      fieldErrors: { slug: ["Escolha outro endereço (slug) disponível."] },
    };
  }

  if (existingEmail) {
    return {
      ok: false,
      error: "Já existe uma conta cadastrada com este e-mail.",
      fieldErrors: { ownerEmail: ["Use outro e-mail para o lojista."] },
    };
  }

  const passwordHash = await hashPassword(data.ownerPassword);

  try {
    await db.batch([
      db
        .prepare(
          `INSERT INTO tenants (
            id, slug, name, whatsapp, plan_id, status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          tenantId,
          data.slug,
          data.storeName,
          sanitizeWhatsappNumber(data.whatsapp),
          data.planId,
          data.status,
          now,
          now,
        ),
      db
        .prepare(
          `INSERT INTO users (
            id, email, password_hash, full_name, role, tenant_id, created_at, updated_at
          ) VALUES (?, ?, ?, ?, 'owner', ?, ?, ?)`,
        )
        .bind(
          ownerId,
          data.ownerEmail,
          passwordHash,
          data.ownerName,
          tenantId,
          now,
          now,
        ),
    ]);
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Não foi possível criar loja e lojista: ${err.message}`
          : "Erro ao provisionar loja e usuário dono.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/lojas");
  revalidatePath(`/${data.slug}`);

  return {
    ok: true,
    data: { tenantId, slug: data.slug },
    message: `Loja "${data.storeName}" e acesso de ${data.ownerEmail} criados com sucesso.`,
  };
}

export async function updateTenantPlanStatusAction(input: {
  tenantId: string;
  planId: string;
  status: TenantStatus;
}): Promise<ActionResult> {
  await requireSuperAdmin();

  const parsed = updateTenantPlanStatusSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const db = await getReadyD1Database();
  if (!db) {
    const updated = updateDemoTenantSettings(parsed.data.tenantId, {
      plan_id: parsed.data.planId,
      status: parsed.data.status,
    });
    revalidatePath("/admin");
    revalidatePath("/admin/lojas");
    if (updated?.slug) revalidatePath(`/${updated.slug}`);
    return { ok: true, data: undefined, message: "Plano e status atualizados." };
  }

  const existing = await db
    .prepare("SELECT slug FROM tenants WHERE id = ? LIMIT 1")
    .bind(parsed.data.tenantId)
    .first<{ slug: string }>();

  await db
    .prepare(
      "UPDATE tenants SET plan_id = ?, status = ?, updated_at = ? WHERE id = ?",
    )
    .bind(parsed.data.planId, parsed.data.status, nowIso(), parsed.data.tenantId)
    .run();

  revalidatePath("/admin");
  revalidatePath("/admin/lojas");
  if (existing?.slug) {
    revalidatePath(`/${existing.slug}`);
  }

  return { ok: true, data: undefined, message: "Plano e status atualizados." };
}
