import {
  getAdminPlans,
  getAdminTenants,
  TenantsManager,
} from "@/features/painel-admin";
import { requireSuperAdmin } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function AdminLojasPage() {
  await requireSuperAdmin();
  const [rows, planRows] = await Promise.all([
    getAdminTenants(),
    getAdminPlans(),
  ]);

  return (
    <TenantsManager
      rows={rows}
      plans={planRows.map((entry) => entry.plan)}
    />
  );
}
