"use client";

import { useState } from "react";
import Image from "next/image";
import { Clock, MapPin, ShoppingBag, Store, Truck } from "lucide-react";
import { Badge, Button, Modal } from "@/components/ui";
import { formatCentsToBRL } from "@/lib/currency";
import { formatWhatsappDisplay } from "@/lib/whatsapp";
import { WEEKDAY_LABELS, type OpeningHoursMap, type Tenant, type WeekdayKey } from "@/types/domain";

interface StoreHeaderProps {
  tenant: Tenant;
  openingHours: OpeningHoursMap;
  cartCount: number;
  cartSubtotalCents: number;
  onOpenCart: () => void;
}

const WEEKDAY_ORDER: WeekdayKey[] = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"];

export function StoreHeader({
  tenant,
  openingHours,
  cartCount,
  cartSubtotalCents,
  onOpenCart,
}: StoreHeaderProps) {
  const [infoOpen, setInfoOpen] = useState(false);

  const initials = tenant.name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <>
      <header className="border-b border-[var(--border-subtle)] bg-[rgba(15,13,11,0.9)] backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3.5">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] font-[family-name:var(--font-display)] text-lg font-extrabold text-[var(--brand-accent)]">
              {tenant.logo_url ? (
                <Image
                  src={tenant.logo_url}
                  alt={`Logo ${tenant.name}`}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              ) : (
                initials || "BP"
              )}
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
                {tenant.name}
              </h1>
              {tenant.tagline ? (
                <p className="mt-1 line-clamp-2 max-w-xl text-sm text-[var(--text-secondary)]">
                  {tenant.tagline}
                </p>
              ) : null}

              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                <Badge tone="neutral">
                  <Clock className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
                  ~{tenant.estimated_time_min} min
                </Badge>
                {tenant.delivery_enabled ? (
                  <Badge tone="neutral">
                    <Truck className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
                    Entrega{" "}
                    {tenant.delivery_fee_cents > 0
                      ? formatCentsToBRL(tenant.delivery_fee_cents)
                      : "grátis"}
                  </Badge>
                ) : null}
                {tenant.pickup_enabled ? (
                  <Badge tone="neutral">
                    <Store className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
                    Retirada
                  </Badge>
                ) : null}
                <button
                  type="button"
                  onClick={() => setInfoOpen(true)}
                  className="text-xs font-semibold text-[var(--brand-accent)] underline-offset-4 hover:underline cursor-pointer"
                >
                  Horários e endereço
                </button>
              </div>
            </div>
          </div>

          <div className="hidden shrink-0 sm:block">
            <Button onClick={onOpenCart} leftIcon={<ShoppingBag className="h-4 w-4" />}>
              {cartCount > 0
                ? `Sacola (${cartCount}) • ${formatCentsToBRL(cartSubtotalCents)}`
                : "Sacola vazia"}
            </Button>
          </div>
        </div>
      </header>

      <Modal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title={tenant.name}
        description="Informações de atendimento e entrega"
      >
        <div className="space-y-5 text-sm">
          {tenant.address ? (
            <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[var(--text-primary)]">Endereço</p>
                <p className="mt-0.5 text-[var(--text-secondary)]">{tenant.address}</p>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3">
              <p className="text-xs text-[var(--text-muted)]">Pedido mínimo</p>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">
                {tenant.min_order_cents > 0
                  ? formatCentsToBRL(tenant.min_order_cents)
                  : "Sem mínimo"}
              </p>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3">
              <p className="text-xs text-[var(--text-muted)]">WhatsApp</p>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">
                {tenant.whatsapp ? formatWhatsappDisplay(tenant.whatsapp) : "Não informado"}
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-[var(--text-primary)]">
              Horário de funcionamento
            </h3>
            <dl className="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
              {WEEKDAY_ORDER.map((day) => (
                <div
                  key={day}
                  className="flex items-center justify-between px-3.5 py-2 text-xs"
                >
                  <dt className="font-medium text-[var(--text-secondary)]">
                    {WEEKDAY_LABELS[day]}
                  </dt>
                  <dd className="font-semibold text-[var(--text-primary)]">
                    {openingHours[day] ?? "Consulte no WhatsApp"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Modal>
    </>
  );
}
