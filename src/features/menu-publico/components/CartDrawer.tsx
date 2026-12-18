"use client";

import { useState } from "react";
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button, EmptyState, Input, Modal, Select, Textarea } from "@/components/ui";
import { formatCentsToBRL } from "@/lib/currency";
import { formatZodError } from "@/lib/validation";
import { buildWhatsappOrderUrl } from "@/lib/whatsapp";
import type { DeliveryType, Tenant } from "@/types/domain";
import { checkoutSchema } from "../schemas";
import { recordWhatsappOrderAction } from "../services/order-actions";
import type { CartItem, CheckoutFormValues } from "../types";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  tenant: Tenant;
  items: CartItem[];
  totalCount: number;
  subtotalCents: number;
  onUpdateQuantity: (key: string, nextQuantity: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

const PAYMENT_OPTIONS = [
  { value: "Pix", label: "Pix" },
  { value: "Cartão na entrega", label: "Cartão na entrega / retirada" },
  { value: "Dinheiro", label: "Dinheiro" },
];

export function CartDrawer({
  open,
  onClose,
  tenant,
  items,
  totalCount,
  subtotalCents,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const defaultDeliveryType: DeliveryType = tenant.delivery_enabled
    ? "delivery"
    : "pickup";

  const [form, setForm] = useState<CheckoutFormValues>({
    customerName: "",
    deliveryType: defaultDeliveryType,
    address: "",
    paymentMethod: "Pix",
    changeFor: "",
    notes: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const deliveryFeeCents =
    form.deliveryType === "delivery" ? tenant.delivery_fee_cents : 0;
  const totalCents = subtotalCents + deliveryFeeCents;
  const belowMinimum =
    tenant.min_order_cents > 0 && subtotalCents < tenant.min_order_cents;

  const handleCheckout = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    if (items.length === 0) return;

    if (!tenant.whatsapp) {
      setFormError("Esta hamburgueria ainda não configurou um número de WhatsApp.");
      return;
    }

    if (belowMinimum) {
      setFormError(
        `O pedido mínimo é ${formatCentsToBRL(tenant.min_order_cents)}.`,
      );
      return;
    }

    const parsed = checkoutSchema.safeParse(form);
    if (!parsed.success) {
      const formatted = formatZodError(parsed.error);
      setFieldErrors(formatted.fieldErrors);
      setFormError(formatted.message);
      return;
    }

    setSubmitting(true);
    try {
      const whatsappUrl = buildWhatsappOrderUrl(tenant.whatsapp, {
        storeName: tenant.name,
        customerName: parsed.data.customerName,
        deliveryType: parsed.data.deliveryType,
        address: parsed.data.address,
        paymentMethod: parsed.data.paymentMethod,
        changeFor: parsed.data.changeFor,
        notes: parsed.data.notes,
        items: items.map((entry) => ({
          name: entry.name,
          quantity: entry.quantity,
          unitPriceCents: entry.unitPriceCents,
          notes: entry.notes,
        })),
        subtotalCents,
        deliveryFeeCents,
        totalCents,
      });

      // Registro leve de métrica (best-effort; não bloqueia o pedido no WhatsApp)
      void recordWhatsappOrderAction({
        tenantId: tenant.id,
        totalCents,
        itemsCount: totalCount,
        deliveryType: parsed.data.deliveryType,
      });

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      onClearCart();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Sua sacola"
      description={
        totalCount > 0
          ? `${totalCount} item(ns) selecionado(s)`
          : "Adicione itens para enviar seu pedido pelo WhatsApp"
      }
      size="lg"
    >
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
          title="Sua sacola está vazia"
          description="Explore os lanches em 3D e adicione seus favoritos para montar o pedido."
        />
      ) : (
        <form onSubmit={handleCheckout} className="space-y-6" noValidate>
          <ul className="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
            {items.map((entry) => (
              <li
                key={entry.key}
                className="flex items-start justify-between gap-3 p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {entry.name}
                  </p>
                  {entry.notes ? (
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Obs.: {entry.notes}
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs font-semibold text-[var(--brand-accent)]">
                    {formatCentsToBRL(entry.unitPriceCents * entry.quantity)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(entry.key, entry.quantity - 1)}
                    aria-label={`Diminuir quantidade de ${entry.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="min-w-5 text-center text-xs font-bold">
                    {entry.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(entry.key, entry.quantity + 1)}
                    aria-label={`Aumentar quantidade de ${entry.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(entry.key)}
                    aria-label={`Remover ${entry.name}`}
                    className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="space-y-4">
            {tenant.delivery_enabled && tenant.pickup_enabled ? (
              <div className="grid grid-cols-2 gap-2">
                {(["delivery", "pickup"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, deliveryType: mode }))}
                    className={
                      form.deliveryType === mode
                        ? "h-11 rounded-[var(--radius-md)] border border-[var(--brand-primary)] bg-[rgba(232,93,42,0.16)] text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
                        : "h-11 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] text-sm font-medium text-[var(--text-secondary)] cursor-pointer"
                    }
                  >
                    {mode === "delivery" ? "Entrega" : "Retirar no balcão"}
                  </button>
                ))}
              </div>
            ) : null}

            <Input
              label="Seu nome"
              required
              placeholder="Como devemos chamar você?"
              value={form.customerName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, customerName: e.target.value }))
              }
              error={fieldErrors.customerName?.[0]}
            />

            {form.deliveryType === "delivery" ? (
              <Input
                label="Endereço de entrega"
                required
                placeholder="Rua, número, complemento e bairro"
                value={form.address}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, address: e.target.value }))
                }
                error={fieldErrors.address?.[0]}
              />
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                label="Forma de pagamento"
                options={PAYMENT_OPTIONS}
                value={form.paymentMethod}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    paymentMethod: e.target.value as CheckoutFormValues["paymentMethod"],
                  }))
                }
              />

              {form.paymentMethod === "Dinheiro" ? (
                <Input
                  label="Troco para"
                  placeholder="Ex.: R$ 100,00"
                  value={form.changeFor}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, changeFor: e.target.value }))
                  }
                />
              ) : null}
            </div>

            <Textarea
              label="Observações do pedido (opcional)"
              placeholder="Interfone, ponto de referência, guardanapos extras..."
              rows={2}
              value={form.notes}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, notes: e.target.value }))
              }
            />
          </div>

          <div className="space-y-1.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 text-sm">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Subtotal</span>
              <span>{formatCentsToBRL(subtotalCents)}</span>
            </div>
            {form.deliveryType === "delivery" ? (
              <div className="flex justify-between text-[var(--text-secondary)]">
                <span>Taxa de entrega</span>
                <span>
                  {deliveryFeeCents > 0
                    ? formatCentsToBRL(deliveryFeeCents)
                    : "Grátis"}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-base font-bold text-[var(--text-primary)]">
              <span>Total</span>
              <span>{formatCentsToBRL(totalCents)}</span>
            </div>
          </div>

          {belowMinimum ? (
            <p role="alert" className="text-xs font-medium text-[var(--status-warning)]">
              Pedido mínimo de {formatCentsToBRL(tenant.min_order_cents)} — faltam{" "}
              {formatCentsToBRL(tenant.min_order_cents - subtotalCents)}.
            </p>
          ) : null}

          {formError ? (
            <div
              role="alert"
              className="rounded-[var(--radius-md)] border border-[rgba(224,82,82,0.35)] bg-[var(--status-danger-soft)] px-3.5 py-2.5 text-xs text-[#ffb3b3]"
            >
              {formError}
            </div>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="ghost"
              onClick={onClearCart}
              className="sm:w-auto"
            >
              Limpar
            </Button>
            <Button
              type="submit"
              size="lg"
              loading={submitting}
              disabled={belowMinimum}
              leftIcon={<MessageCircle className="h-4 w-4" />}
              className="flex-1"
            >
              Enviar pedido no WhatsApp • {formatCentsToBRL(totalCents)}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
