import "server-only";

import { getReadyD1Database } from "@/lib/db";
import { getDemoStore } from "@/lib/db/demo-store";
import { mapPlanRow, type D1PlanRow } from "@/lib/db/helpers";
import type { Plan } from "@/types/domain";

export type PlansQueryResult =
  | { status: "ok"; plans: Plan[] }
  | { status: "demo"; plans: Plan[] }
  | { status: "error"; plans: []; message: string };

export async function getActivePlans(): Promise<PlansQueryResult> {
  try {
    const db = await getReadyD1Database();
    if (!db) {
      const store = getDemoStore();
      return {
        status: "demo",
        plans: store.plans
          .filter((plan) => plan.is_active)
          .sort((a, b) => a.sort_order - b.sort_order),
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
