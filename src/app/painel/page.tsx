import Link from "next/link";
import { ArrowRight, Box, FolderKanban, MessageCircle, QrCode, UtensilsCrossed } from "lucide-react";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { getOwnerOverviewStats } from "@/features/painel-lojista";
import { requireOwner } from "@/lib/auth/guards";
import { TENANT_STATUS_LABELS } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function PainelHomePage() {
  const { tenant, plan } = await requireOwner();
  const stats = await getOwnerOverviewStats(tenant.id);

  const metrics = [
    {
      label: "Itens cadastrados",
      value: `${stats.totalItems} / ${plan.max_items}`,
      hint: `${stats.availableItems} visíveis no cardápio`,
      icon: UtensilsCrossed,
    },
    {
      label: "Lanches com 3D",
      value: String(stats.itemsWith3D),
      hint: plan.has_3d_viewer ? "Visualizador 3D ativo" : "3D desativado no plano",
      icon: Box,
    },
    {
      label: "Categorias",
      value: String(stats.totalCategories),
      hint: "Seções do cardápio",
      icon: FolderKanban,
    },
    {
      label: "Pedidos WhatsApp",
      value: String(stats.whatsappOrdersCount),
      hint: "Cliques registrados",
      icon: MessageCircle,
    },
  ];

  const shortcuts = [
    {
      href: "/painel/itens",
      title: "Gerenciar itens",
      description: "Adicione lanches, fotos, preços e oculte itens indisponíveis.",
    },
    {
      href: "/painel/montador",
      title: "Montador 3D ao vivo",
      description: "Personalize cada camada do seu burger em tempo real.",
    },
    {
      href: "/painel/loja",
      title: "Configurar minha loja",
      description: "Atualize WhatsApp, logo, cores, horários e taxa de entrega.",
    },
    {
      href: "/painel/compartilhar",
      title: "Baixar QR Code",
      description: "Copie o link público ou baixe o QR Code pronto para impressão.",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              {tenant.name}
            </h1>
            <Badge tone={tenant.status === "active" ? "success" : "warning"}>
              {TENANT_STATUS_LABELS[tenant.status]}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Plano {plan.name} • Cardápio em <code>/{tenant.slug}</code>
          </p>
        </div>

        <Link
          href="/painel/compartilhar"
          className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-primary-fg)] hover:brightness-110"
        >
          <QrCode className="h-4 w-4" aria-hidden="true" />
          Compartilhar cardápio
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {metric.label}
                  </span>
                  <Icon
                    className="h-4 w-4 text-[var(--brand-accent)]"
                    aria-hidden="true"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <p className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--text-primary)]">
                  {metric.value}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {metric.hint}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {shortcuts.map((item) => (
          <Link key={item.href} href={item.href} className="group block">
            <Card className="h-full transition-colors group-hover:border-[var(--border-strong)]">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <ArrowRight
                    className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--brand-accent)]"
                    aria-hidden="true"
                  />
                </div>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
