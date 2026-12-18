"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CreditCard,
  LogOut,
  ShieldCheck,
  Store,
} from "lucide-react";
import { Badge } from "@/components/ui";
import { signOutAction } from "@/lib/auth/actions";
import { cn } from "@/lib/cn";

interface AdminShellProps {
  adminEmail: string;
  children: ReactNode;
}

const ADMIN_NAV = [
  { href: "/admin", label: "Números", icon: BarChart3 },
  { href: "/admin/lojas", label: "Lojas", icon: Store },
  { href: "/admin/planos", label: "Planos", icon: CreditCard },
];

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="flex flex-col border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-[family-name:var(--font-display)] text-sm font-bold text-[var(--text-primary)]">
                Bora Pedir
              </p>
              <Badge tone="accent" className="mt-0.5 text-[10px]">
                super_admin
              </Badge>
            </div>
          </Link>
        </div>

        <nav
          aria-label="Menu administrativo"
          className="flex gap-1 overflow-x-auto px-3 py-3 lg:flex-1 lg:flex-col lg:overflow-visible"
        >
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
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
                    active
                      ? "text-[var(--brand-accent)]"
                      : "text-[var(--text-muted)]",
                  )}
                  aria-hidden="true"
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden space-y-3 border-t border-[var(--border-subtle)] p-4 lg:block">
          <p className="truncate text-xs text-[var(--text-muted)]">
            {adminEmail}
          </p>
          <form action={signOutAction}>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[rgba(247,241,232,0.05)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sair
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-2 text-xs lg:hidden">
          <span className="truncate text-[var(--text-muted)]">{adminEmail}</span>
          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1 font-semibold text-[var(--text-secondary)] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sair
            </button>
          </form>
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
