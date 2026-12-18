import { ShareQrCard } from "@/features/painel-lojista";
import { requireOwner } from "@/lib/auth/guards";
import { getAppUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function PainelCompartilharPage() {
  const { tenant } = await requireOwner();
  const publicUrl = `${getAppUrl()}/${tenant.slug}`;

  return (
    <ShareQrCard
      storeName={tenant.name}
      slug={tenant.slug}
      publicUrl={publicUrl}
    />
  );
}
