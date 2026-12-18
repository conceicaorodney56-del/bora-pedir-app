import { getAdminMetrics, MetricsGrid } from "@/features/painel-admin";
import { requireSuperAdmin } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  await requireSuperAdmin();
  const metrics = await getAdminMetrics();

  return <MetricsGrid metrics={metrics} />;
}
