"use client";

import { useEffect, useState } from "react";
import { Button, Input, Modal, Select } from "@/components/ui";
import { TENANT_STATUS_LABELS, type Plan, type TenantStatus } from "@/types/domain";
import { createTenantWithOwnerAction } from "../services/tenants-actions";

interface CreateTenantModalProps {
  open: boolean;
  onClose: () => void;
  plans: Plan[];
  onCreated: (message: string) => void;
}

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

const STATUS_OPTIONS = (
  ["active", "trial", "suspended", "inactive"] as TenantStatus[]
).map((value) => ({
  value,
  label: TENANT_STATUS_LABELS[value],
}));

export function CreateTenantModal({
  open,
  onClose,
  plans,
  onCreated,
}: CreateTenantModalProps) {
  const [storeName, setStoreName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [whatsapp, setWhatsapp] = useState("");
  const [planId, setPlanId] = useState(plans[0]?.id ?? "");
  const [status, setStatus] = useState<TenantStatus>("active");
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!open) return;
    setStoreName("");
    setSlug("");
    setSlugEdited(false);
    setWhatsapp("");
    setPlanId(plans[0]?.id ?? "");
    setStatus("active");
    setOwnerName("");
    setOwnerEmail("");
    setOwnerPassword("");
    setError(null);
    setFieldErrors({});
  }, [open, plans]);

  const handleStoreNameChange = (value: string) => {
    setStoreName(value);
    if (!slugEdited) {
      setSlug(slugify(value));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors({});

    try {
      const result = await createTenantWithOwnerAction({
        storeName,
        slug,
        whatsapp,
        planId,
        status,
        ownerName,
        ownerEmail,
        ownerPassword,
      });

      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      onCreated(result.message ?? "Loja criada com sucesso.");
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Criar nova loja + dono"
      description="O usuário dono é criado com segurança no servidor e já pode fazer login em /entrar."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error ? (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] border border-[rgba(224,82,82,0.35)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm text-[#ffb3b3]"
          >
            {error}
          </div>
        ) : null}

        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-accent)]">
            Dados da hamburgueria
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nome da loja"
              required
              placeholder="Ex.: Parrilla Urbana Burger"
              value={storeName}
              onChange={(e) => handleStoreNameChange(e.target.value)}
              error={fieldErrors.storeName?.[0]}
            />
            <Input
              label="Slug (endereço público)"
              required
              placeholder="parrilla-urbana"
              hint="Ficará acessível em /seu-slug"
              value={slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(e.target.value);
              }}
              error={fieldErrors.slug?.[0]}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="WhatsApp"
              required
              placeholder="5511999999999"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              error={fieldErrors.whatsapp?.[0]}
            />
            <Select
              label="Plano"
              required
              value={planId}
              onChange={(e) => setPlanId(e.target.value)}
              options={plans.map((plan) => ({
                value: plan.id,
                label: `${plan.name} (${plan.max_items} itens)`,
              }))}
              error={fieldErrors.planId?.[0]}
            />
            <Select
              label="Status inicial"
              value={status}
              onChange={(e) => setStatus(e.target.value as TenantStatus)}
              options={STATUS_OPTIONS}
            />
          </div>
        </div>

        <div className="space-y-4 border-t border-[var(--border-subtle)] pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-accent)]">
            Acesso do lojista (owner)
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nome do responsável"
              required
              placeholder="Ex.: Carlos Henrique"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              error={fieldErrors.ownerName?.[0]}
            />
            <Input
              label="E-mail de login"
              type="email"
              required
              placeholder="dono@hamburgueria.com.br"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              error={fieldErrors.ownerEmail?.[0]}
            />
          </div>

          <Input
            label="Senha inicial"
            type="password"
            required
            placeholder="Mínimo de 8 caracteres"
            hint="Compartilhe com o lojista por canal seguro."
            value={ownerPassword}
            onChange={(e) => setOwnerPassword(e.target.value)}
            error={fieldErrors.ownerPassword?.[0]}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            Criar loja e usuário dono
          </Button>
        </div>
      </form>
    </Modal>
  );
}
