import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { getPublicSupabaseEnv } from "@/lib/env";

function getServiceRoleKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!key || key.includes("sua-chave")) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY não está configurada no servidor (.env.local).",
    );
  }
  return key;
}

/**
 * Cliente Supabase privilegiado com chave service_role.
 * PROTEGIDO por `server-only`: jamais pode ser importado em Client Components.
 * Deve ser chamado exclusivamente após validação de papel `super_admin`.
 */
export function createAdminSupabaseClient(): SupabaseClient<Database> {
  const { url } = getPublicSupabaseEnv();
  const serviceRoleKey = getServiceRoleKey();

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
