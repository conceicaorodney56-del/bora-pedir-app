import Link from "next/link";
import { Flame } from "lucide-react";
import { EmptyState } from "@/components/ui";

export default function StoreNotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg items-center px-4 py-16">
      <EmptyState
        icon={<Flame className="h-6 w-6" aria-hidden="true" />}
        title="Hamburgueria não encontrada"
        description="Verifique o endereço digitado ou confirme se o cardápio desta loja está ativo no momento."
        action={
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-5 text-sm font-semibold text-[var(--brand-primary-fg)] hover:brightness-110"
          >
            Ir para o Bora Pedir
          </Link>
        }
        className="w-full"
      />
    </main>
  );
}
