import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { AdminMetrics } from "../types";

interface MetricsGridProps {
  metrics: AdminMetrics;
}

export function MetricsGrid({ metrics }: MetricsGridProps) {
  const cards = [
    {
      label: "Total de lojas",
      value: metrics.totalTenants,
      hint: `${metrics.pausedTenants} suspensa(s) ou inativa(s)`,
      icon: Store,
    },
    {
      label: "Lojas em operação",
      value: metrics.activeTenants + metrics.trialTenants,
      hint: `${metrics.activeTenants} ativa(s) • ${metrics.trialTenants} em teste`,
      icon: CheckCircle2,
    },
    {
      label: "Itens cadastrados",
      value: metrics.totalItems,
      hint: "Em todos os cardápios",
      icon: UtensilsCrossed,
    },
    {
      label: "Pedidos WhatsApp",
      value: metrics.totalWhatsappOrders,
      hint: "Cliques registrados na plataforma",
      icon: MessageCircle,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Visão Geral da Plataforma
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Números consolidados das hamburguerias, planos e pedidos no Bora
            Pedir.
          </p>
        </div>

        <Link
          href="/admin/lojas"
          className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-primary-fg)] hover:brightness-110"
        >
          Gerenciar lojas
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {card.label}
                  </span>
                  <Icon
                    className="h-4 w-4 text-[var(--brand-accent)]"
                    aria-hidden="true"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <p className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-[var(--text-primary)]">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {card.hint}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Distribuição de lojas por plano</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {metrics.planDistribution.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              Nenhum plano cadastrado ainda.
            </p>
          ) : (
            metrics.planDistribution.map((entry) => {
              const pct =
                metrics.totalTenants > 0
                  ? Math.round((entry.count / metrics.totalTenants) * 100)
                  : 0;
              return (
                <div key={entry.planId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[var(--text-primary)]">
                      {entry.planName}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {entry.count} loja(s) ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-[var(--brand-primary)]"
                    />
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
