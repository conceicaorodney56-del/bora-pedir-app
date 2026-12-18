"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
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
  // 1. Garante que o chamador é super_admin antes de tocar na chave service_role
  await requireSuperAdmin();

  const parsed = createTenantWithOwnerSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const data = parsed.data;
  const admin = createAdminSupabaseClient();

  // 2. Verifica se o slug já está em uso antes de criar o usuário no Auth
  const { data: existingTenant } = await admin
    .from("tenants")
    .select("id")
    .eq("slug", data.slug)
    .maybeSingle();

  if (existingTenant) {
    return {
      ok: false,
      error: `O slug "${data.slug}" já está em uso por outra loja.`,
      fieldErrors: { slug: ["Escolha outro endereço (slug) disponível."] },
    };
  }

  // 3. Cria o usuário dono via Supabase Auth Admin (service_role server-only)
  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email: data.ownerEmail,
    password: data.ownerPassword,
    email_confirm: true,
    user_metadata: { full_name: data.ownerName },
  });

  if (authError || !authData.user) {
    return {
      ok: false,
      error:
        authError?.message.includes("already")
          ? "Já existe uma conta cadastrada com este e-mail."
          : `Não foi possível criar o usuário dono: ${authError?.message ?? "erro desconhecido"}`,
    };
  }

  const ownerUserId = authData.user.id;

  // 4. Cria a loja (tenant)
  const { data: tenant, error: tenantError } = await admin
    .from("tenants")
    .insert({
      name: data.storeName,
      slug: data.slug,
      whatsapp: sanitizeWhatsappNumber(data.whatsapp),
      plan_id: data.planId,
      status: data.status,
    })
    .select("id, slug")
    .single();

  if (tenantError || !tenant) {
    await admin.auth.admin.deleteUser(ownerUserId);
    return {
      ok: false,
      error: `Não foi possível criar a loja: ${tenantError?.message ?? "erro desconhecido"}`,
    };
  }

  // 5. Vincula o perfil como owner da nova loja (com rollback se falhar)
  const { error: profileError } = await admin.from("profiles").upsert({
    id: ownerUserId,
    email: data.ownerEmail,
    full_name: data.ownerName,
    role: "owner",
    tenant_id: tenant.id,
  });

  if (profileError) {
    await admin.from("tenants").delete().eq("id", tenant.id);
    await admin.auth.admin.deleteUser(ownerUserId);
    return {
      ok: false,
      error: `Erro ao vincular perfil do lojista: ${profileError.message}`,
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/lojas");
  revalidatePath(`/${tenant.slug}`);

  return {
    ok: true,
    data: { tenantId: tenant.id, slug: tenant.slug },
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

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("tenants")
    .update({
      plan_id: parsed.data.planId,
      status: parsed.data.status,
    })
    .eq("id", parsed.data.tenantId)
    .select("slug")
    .single();

  if (error) {
    return {
      ok: false,
      error: `Não foi possível atualizar a loja: ${error.message}`,
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/lojas");
  if (data?.slug) {
    revalidatePath(`/${data.slug}`);
  }

  return { ok: true, data: undefined, message: "Plano e status atualizados." };
}
