import {
  CategoriesManager,
  getOwnerCategories,
} from "@/features/painel-lojista";
import { requireOwner } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function PainelCategoriasPage() {
  const { tenant } = await requireOwner();
  const categories = await getOwnerCategories(tenant.id);

  return <CategoriesManager categories={categories} />;
}
