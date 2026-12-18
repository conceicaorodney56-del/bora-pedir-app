import { getAdminPlans, PlansManager } from "@/features/painel-admin";
import { requireSuperAdmin } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function AdminPlanosPage() {
  await requireSuperAdmin();
  const rows = await getAdminPlans();

  return <PlansManager rows={rows} />;
}
