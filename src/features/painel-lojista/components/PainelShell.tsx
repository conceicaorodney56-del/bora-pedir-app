"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Box,
  ExternalLink,
  Flame,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  QrCode,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { signOutAction } from "@/lib/auth/actions";
import { cn } from "@/lib/cn";
import type { Plan, Tenant } from "@/types/domain";

interface PainelShellProps {
  tenant: Tenant;
  plan: Plan;
  itemCount: number;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: "/painel", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/painel/itens", label: "Itens", icon: UtensilsCrossed },
  { href: "/painel/categorias", label: "Categorias", icon: FolderKanban },
  { href: "/painel/montador", label: "Montador 3D", icon: Box },
  { href: "/painel/loja", label: "Minha Loja", icon: Store },
  { href: "/painel/compartilhar", label: "Link e QR Code", icon: QrCode },
];

export function PainelShell({
  tenant,
  plan,
  itemCount,
  children,
}: PainelShellProps) {
  const pathname = usePathname();
  const usagePct = Math.min(100, Math.round((itemCount / plan.max_items) * 100));
  const atLimit = itemCount >= plan.max_items;

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="flex flex-col border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <Link href="/painel" className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-display)] text-sm font-bold text-[var(--text-primary)]">
                {tenant.name}
              </p>
              <p className="truncate text-[11px] text-[var(--text-muted)]">
                /{tenant.slug}
              </p>
            </div>
          </Link>

          <Link
            href={`/${tenant.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir cardápio público em nova aba"
            title="Ver cardápio público"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <nav
          aria-label="Menu do painel do lojista"
          className="flex gap-1 overflow-x-auto px-3 py-3 lg:flex-1 lg:flex-col lg:overflow-visible"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/painel"
                ? pathname === "/painel"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[rgba(232,93,42,0.16)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[rgba(247,241,232,0.05)] hover:text-[var(--text-primary)]",
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-[var(--brand-accent)]" : "text-[var(--text-muted)]",
                  )}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden space-y-4 border-t border-[var(--border-subtle)] p-4 lg:block">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-primary)]">
                {plan.name}
              </span>
              <span
                className={
                  atLimit
                    ? "font-bold text-[var(--status-danger)]"
                    : "text-[var(--text-secondary)]"
                }
              >
                {itemCount}/{plan.max_items} itens
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
              <div
                style={{ width: `${usagePct}%` }}
                className={cn(
                  "h-full rounded-full transition-all",
                  atLimit ? "bg-[var(--status-danger)]" : "bg-[var(--brand-primary)]",
                )}
              />
            </div>
          </div>

          <form action={signOutAction}>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[rgba(247,241,232,0.05)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sair da conta
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-2 text-xs lg:hidden">
          <span className="text-[var(--text-secondary)]">
            {plan.name}:{" "}
            <strong className={atLimit ? "text-[var(--status-danger)]" : "text-[var(--text-primary)]"}>
              {itemCount}/{plan.max_items} itens
            </strong>
          </span>
          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1 font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sair
            </button>
          </form>
        </div>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
