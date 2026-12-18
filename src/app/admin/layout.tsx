import type { ReactNode } from "react";
import { AdminShell } from "@/features/painel-admin";
import { requireSuperAdmin } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { email } = await requireSuperAdmin();

  return <AdminShell adminEmail={email}>{children}</AdminShell>;
}
