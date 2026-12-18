import type { ReactNode } from "react";
import { getOwnerItemCount, PainelShell } from "@/features/painel-lojista";
import { requireOwner } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function PainelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { tenant, plan } = await requireOwner();
  const itemCount = await getOwnerItemCount(tenant.id);

  return (
    <PainelShell tenant={tenant} plan={plan} itemCount={itemCount}>
      {children}
    </PainelShell>
  );
}
