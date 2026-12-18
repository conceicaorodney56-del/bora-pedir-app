import {
  BurgerBuilderStudio,
  getOwnerItems,
} from "@/features/painel-lojista";
import { requireOwner } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

interface MontadorPageProps {
  searchParams: Promise<{ item?: string }>;
}

export default async function PainelMontadorPage({
  searchParams,
}: MontadorPageProps) {
  const [{ tenant, plan }, params] = await Promise.all([
    requireOwner(),
    searchParams,
  ]);
  const items = await getOwnerItems(tenant.id);

  return (
    <BurgerBuilderStudio
      items={items}
      has3DPlan={plan.has_3d_viewer}
      initialItemId={params.item}
    />
  );
}
