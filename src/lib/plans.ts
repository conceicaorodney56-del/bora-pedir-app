import "server-only";

import { hasPublicSupabaseEnv } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Plan } from "@/types/domain";

export type PlansQueryResult =
  | { status: "ok"; plans: Plan[] }
  | { status: "unconfigured"; plans: []; message: string }
  | { status: "error"; plans: []; message: string };

export async function getActivePlans(): Promise<PlansQueryResult> {
  if (!hasPublicSupabaseEnv()) {
    return {
      status: "unconfigured",
      plans: [],
      message:
        "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY em .env.local e execute as migrações SQL para exibir os planos ao vivo.",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("plans")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      return {
        status: "error",
        plans: [],
        message: `Não foi possível ler a tabela plans: ${error.message}`,
      };
    }

    return {
      status: "ok",
      plans: data ?? [],
    };
  } catch (err) {
    const detail =
      err instanceof Error ? err.message : "Erro inesperado ao conectar ao Supabase.";
    return {
      status: "error",
      plans: [],
      message: detail,
    };
  }
}
