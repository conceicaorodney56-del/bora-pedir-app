import {
  getOwnerCategories,
  getOwnerItems,
  ItemsManager,
} from "@/features/painel-lojista";
import { requireOwner } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function PainelItensPage() {
  const { tenant, plan } = await requireOwner();
  const [categories, items] = await Promise.all([
    getOwnerCategories(tenant.id),
    getOwnerItems(tenant.id),
  ]);

  return (
    <ItemsManager
      tenantId={tenant.id}
      plan={plan}
      categories={categories}
      items={items}
    />
  );
}
