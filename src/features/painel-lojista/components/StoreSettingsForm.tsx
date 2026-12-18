"use client";

import { useState } from "react";
import { Check, Save } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Switch,
  Textarea,
} from "@/components/ui";
import { centsToInputValue, parseBRLToCents } from "@/lib/currency";
import {
  WEEKDAY_LABELS,
  type OpeningHoursMap,
  type Tenant,
  type WeekdayKey,
} from "@/types/domain";
import { updateStoreSettingsAction } from "../services/store-actions";
import { ImageUploader } from "./ImageUploader";

interface StoreSettingsFormProps {
  tenant: Tenant;
  initialHours: OpeningHoursMap;
}

const WEEKDAYS: WeekdayKey[] = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"];

export function StoreSettingsForm({
  tenant,
  initialHours,
}: StoreSettingsFormProps) {
  const [name, setName] = useState(tenant.name);
  const [tagline, setTagline] = useState(tenant.tagline);
  const [whatsapp, setWhatsapp] = useState(tenant.whatsapp);
  const [logoUrl, setLogoUrl] = useState<string | null>(tenant.logo_url);
  const [primaryColor, setPrimaryColor] = useState(tenant.primary_color);
  const [accentColor, setAccentColor] = useState(tenant.accent_color);
  const [address, setAddress] = useState(tenant.address);
  const [deliveryEnabled, setDeliveryEnabled] = useState(tenant.delivery_enabled);
  const [pickupEnabled, setPickupEnabled] = useState(tenant.pickup_enabled);
  const [deliveryFeeText, setDeliveryFeeText] = useState(
    centsToInputValue(tenant.delivery_fee_cents),
  );
  const [minOrderText, setMinOrderText] = useState(
    centsToInputValue(tenant.min_order_cents),
  );
  const [estimatedTimeMin, setEstimatedTimeMin] = useState(
    tenant.estimated_time_min,
  );
  const [openingHours, setOpeningHours] = useState<OpeningHoursMap>(initialHours);

  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    setFieldErrors({});

    try {
      const result = await updateStoreSettingsAction({
        name,
        tagline,
        whatsapp,
        logoUrl,
        primaryColor,
        accentColor,
        address,
        deliveryEnabled,
        pickupEnabled,
        deliveryFeeCents: parseBRLToCents(deliveryFeeText),
        minOrderCents: parseBRLToCents(minOrderText),
        estimatedTimeMin,
        openingHours,
      });

      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      setFeedback({
        type: "ok",
        text: result.message ?? "Alterações salvas.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Minha Loja
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Personalize nome, WhatsApp, identidade visual, horários e regras de
            entrega do cardápio <code>/{tenant.slug}</code>.
          </p>
        </div>

        <Button type="submit" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
          Salvar configurações
        </Button>
      </div>

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={
            feedback.type === "ok"
              ? "flex items-center gap-2 rounded-[var(--radius-md)] border border-[rgba(46,160,67,0.35)] bg-[var(--status-success-soft)] px-4 py-3 text-sm text-[#8ce89f]"
              : "rounded-[var(--radius-md)] border border-[rgba(224,82,82,0.35)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm text-[#ffb3b3]"
          }
        >
          {feedback.type === "ok" ? <Check className="h-4 w-4" /> : null}
          {feedback.text}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Identidade da hamburgueria</CardTitle>
          <CardDescription>
            Informações exibidas no topo do cardápio público e nas mensagens do
            WhatsApp.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nome da loja"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={fieldErrors.name?.[0]}
            />
            <Input
              label="WhatsApp para pedidos"
              required
              placeholder="5511999999999"
              hint="Com DDD (DDI 55 adicionado automaticamente se omitido)."
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              error={fieldErrors.whatsapp?.[0]}
            />
          </div>

          <Textarea
            label="Slogan / descrição curta"
            rows={2}
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            error={fieldErrors.tagline?.[0]}
          />

          <Input
            label="Endereço da loja"
            placeholder="Rua, número, bairro e cidade"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <ImageUploader
            tenantId={tenant.id}
            folder="logos"
            label="Logo da hamburgueria"
            value={logoUrl}
            onChange={setLogoUrl}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="primary-color"
                className="text-sm font-medium text-[var(--text-primary)]"
              >
                Cor principal (botões e destaque)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="primary-color"
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="h-11 w-14 cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-transparent p-1"
                />
                <Input
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  aria-label="Código hexadecimal da cor principal"
                  error={fieldErrors.primaryColor?.[0]}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="accent-color"
                className="text-sm font-medium text-[var(--text-primary)]"
              >
                Cor secundária (selos e detalhes)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="accent-color"
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-11 w-14 cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-transparent p-1"
                />
                <Input
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  aria-label="Código hexadecimal da cor secundária"
                  error={fieldErrors.accentColor?.[0]}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Entrega e retirada</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
            <Switch
              checked={deliveryEnabled}
              onChange={setDeliveryEnabled}
              label="Aceitar pedidos para entrega (delivery)"
            />
            <Switch
              checked={pickupEnabled}
              onChange={setPickupEnabled}
              label="Aceitar retirada no balcão"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Taxa de entrega (R$)"
              inputMode="decimal"
              value={deliveryFeeText}
              onChange={(e) => setDeliveryFeeText(e.target.value)}
              hint="0,00 para entrega grátis"
            />
            <Input
              label="Pedido mínimo (R$)"
              inputMode="decimal"
              value={minOrderText}
              onChange={(e) => setMinOrderText(e.target.value)}
              hint="0,00 para sem mínimo"
            />
            <Input
              label="Tempo médio (min)"
              type="number"
              min={5}
              max={240}
              value={String(estimatedTimeMin)}
              onChange={(e) => setEstimatedTimeMin(Number(e.target.value) || 35)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Horários de funcionamento</CardTitle>
          <CardDescription>
            Ex.: 18:00 - 23:30 ou Fechado.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {WEEKDAYS.map((day) => (
            <Input
              key={day}
              label={WEEKDAY_LABELS[day]}
              placeholder="18:00 - 23:00"
              value={openingHours[day] ?? ""}
              onChange={(e) =>
                setOpeningHours((prev) => ({ ...prev, [day]: e.target.value }))
              }
            />
          ))}
        </CardContent>
      </Card>
    </form>
  );
}
