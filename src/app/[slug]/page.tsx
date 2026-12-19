import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { EmptyState } from "@/components/ui";
import {
  getPublicMenuBySlug,
  PublicMenuClient,
} from "@/features/menu-publico";

export const dynamic = "force-dynamic";

interface StoreMenuPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: StoreMenuPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublicMenuBySlug(slug);

  if (result.status !== "ok") {
    return { title: "Cardápio Digital" };
  }

  return {
    title: result.data.tenant.name,
    description:
      result.data.tenant.tagline ||
      `Confira o cardápio digital 3D da ${result.data.tenant.name} e peça pelo WhatsApp.`,
  };
}

export default async function StoreMenuPage({ params }: StoreMenuPageProps) {
  const { slug } = await params;
  const result = await getPublicMenuBySlug(slug);

  if (result.status === "not_found") {
    notFound();
  }

  if (result.status !== "ok") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl items-center px-4 py-16">
        <EmptyState
          icon={<AlertTriangle className="h-6 w-6" aria-hidden="true" />}
          title={
            result.status === "unconfigured"
              ? "Banco Cloudflare D1 ainda não vinculado"
              : "Não foi possível abrir o cardápio"
          }
          description={result.message}
          action={
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-primary-fg)]"
            >
              Voltar à página inicial
            </Link>
          }
          className="w-full"
        />
      </main>
    );
  }

  return <PublicMenuClient data={result.data} />;
}
