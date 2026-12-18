import {
  parseStoreOpeningHours,
  StoreSettingsForm,
} from "@/features/painel-lojista";
import { requireOwner } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function PainelLojaPage() {
  const { tenant } = await requireOwner();
  const initialHours = parseStoreOpeningHours(tenant.opening_hours);

  return <StoreSettingsForm tenant={tenant} initialHours={initialHours} />;
}
