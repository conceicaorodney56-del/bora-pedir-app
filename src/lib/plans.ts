import "server-only";

import { getReadyD1Database } from "@/lib/db";
import { mapPlanRow, type D1PlanRow } from "@/lib/db/helpers";
import type { Plan } from "@/types/domain";

export type PlansQueryResult =
  | { status: "ok"; plans: Plan[] }
  | { status: "unconfigured"; plans: []; message: string }
  | { status: "error"; plans: []; message: string };

export async function getActivePlans(): Promise<PlansQueryResult> {
  try {
    const db = await getReadyD1Database();
    if (!db) {
      return {
        status: "unconfigured",
        plans: [],
        message:
          "Vincule um banco Cloudflare D1 com o nome de variável DB nas configurações do Worker (Settings → Bindings → Add → D1 Database). As tabelas e os planos são criados automaticamente.",
      };
    }

    const { results } = await db
      .prepare("SELECT * FROM plans WHERE is_active = 1 ORDER BY sort_order ASC")
      .all<D1PlanRow>();

    return {
      status: "ok",
      plans: (results ?? []).map(mapPlanRow),
    };
  } catch (err) {
    return {
      status: "error",
      plans: [],
      message:
        err instanceof Error
          ? err.message
          : "Erro inesperado ao consultar o Cloudflare D1.",
    };
  }
}
