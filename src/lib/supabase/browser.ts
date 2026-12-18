import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { getPublicSupabaseEnv } from "@/lib/env";

let browserClient: ReturnType<typeof createBrowserClient<Database>> | null =
  null;

/**
 * Cliente Supabase para uso em Client Components (navegador).
 * Utiliza exclusivamente a chave pública (anon) sujeita às políticas de RLS.
 */
export function createBrowserSupabaseClient() {
  if (!browserClient) {
    const { url, anonKey } = getPublicSupabaseEnv();
    browserClient = createBrowserClient<Database>(url, anonKey);
  }
  return browserClient;
}
