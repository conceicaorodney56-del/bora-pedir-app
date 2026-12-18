"use client";

import { useState } from "react";
import { Box, Check, CreditCard, Pencil, Plus } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Modal,
  Switch,
  Textarea,
} from "@/components/ui";
import { centsToInputValue, formatCentsToBRL, parseBRLToCents } from "@/lib/currency";
import type { Plan } from "@/types/domain";
import { createPlanAction, updatePlanAction } from "../services/plans-actions";
import type { AdminPlanRow } from "../types";

interface PlansManagerProps {
  rows: AdminPlanRow[];
}

export function PlansManager({ rows }: PlansManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [priceText, setPriceText] = useState("99,00");
  const [maxItems, setMaxItems] = useState(25);
  const [has3dViewer, setHas3dViewer] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setPriceText("99,00");
    setMaxItems(25);
    setHas3dViewer(true);
    setIsActive(true);
    setSortOrder(rows.length + 1);
    setError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (plan: Plan) => {
    setEditing(plan);
    setName(plan.name);
    setSlug(plan.slug);
    setDescription(plan.description);
    setPriceText(centsToInputValue(plan.price_cents));
    setMaxItems(plan.max_items);
    setHas3dViewer(plan.has_3d_viewer);
    setIsActive(plan.is_active);
    setSortOrder(plan.sort_order);
    setError(null);
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors({});

    const payload = {
      name,
      slug,
      description,
      priceCents: parseBRLToCents(priceText),
      maxItems,
      has3dViewer,
      isActive,
      sortOrder,
    };

    try {
      const result = editing
        ? await updatePlanAction(editing.id, payload)
        : await createPlanAction(payload);

      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      setSuccessMsg(result.message ?? "Plano salvo.");
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Planos da Plataforma
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Defina preços mensais (em centavos no banco), limite de itens e
            acesso ao 3D.
          </p>
        </div>

        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Novo plano
        </Button>
      </div>

      {successMsg ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[rgba(46,160,67,0.35)] bg-[var(--status-success-soft)] px-4 py-3 text-sm text-[#8ce89f]"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          {successMsg}
        </div>
      ) : null}

      {rows.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-6 w-6" aria-hidden="true" />}
          title="Nenhum plano cadastrado"
          description="Crie os planos comerciais do Bora Pedir para atribuir às hamburguerias."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {rows.map(({ plan, tenantsCount }) => (
            <Card key={plan.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{plan.name}</CardTitle>
                  <Badge tone={plan.is_active ? "success" : "neutral"}>
                    {plan.is_active ? "Ativo" : "Inativo"}
                  </Badge>
                </div>
                <CardDescription>{plan.description || plan.slug}</CardDescription>
              </CardHeader>

              <CardContent className="flex-1 space-y-3">
                <p className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--text-primary)]">
                  {formatCentsToBRL(plan.price_cents)}
                  <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">
                    /mês
                  </span>
                </p>

                <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                  <p>
                    Limite:{" "}
                    <strong className="text-[var(--text-primary)]">
                      {plan.max_items} itens
                    </strong>
                  </p>
                  <p className="inline-flex items-center gap-1.5">
                    <Box className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
                    {plan.has_3d_viewer ? "Visualizador 3D incluso" : "Sem visualizador 3D"}
                  </p>
                  <p>
                    Lojas neste plano:{" "}
                    <strong className="text-[var(--text-primary)]">
                      {tenantsCount}
                    </strong>
                  </p>
                </div>
              </CardContent>

              <CardFooter>
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full"
                  onClick={() => openEdit(plan)}
                  leftIcon={<Pencil className="h-3.5 w-3.5" />}
                >
                  Editar plano
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Editar plano — ${editing.name}` : "Novo plano"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error ? (
            <div
              role="alert"
              className="rounded-[var(--radius-md)] border border-[rgba(224,82,82,0.35)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm text-[#ffb3b3]"
            >
              {error}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nome do plano"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={fieldErrors.name?.[0]}
            />
            <Input
              label="Slug"
              required
              placeholder="brasa-pro"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              error={fieldErrors.slug?.[0]}
            />
          </div>

          <Textarea
            label="Descrição"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Preço mensal (R$)"
              required
              inputMode="decimal"
              value={priceText}
              onChange={(e) => setPriceText(e.target.value)}
              error={fieldErrors.priceCents?.[0]}
            />
            <Input
              label="Máximo de itens"
              type="number"
              required
              min={1}
              max={5000}
              value={String(maxItems)}
              onChange={(e) => setMaxItems(Number(e.target.value) || 1)}
              error={fieldErrors.maxItems?.[0]}
            />
            <Input
              label="Ordem"
              type="number"
              min={0}
              max={999}
              value={String(sortOrder)}
              onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
            />
          </div>

          <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
            <Switch
              checked={has3dViewer}
              onChange={setHas3dViewer}
              label="Habilitar visualizador 3D"
            />
            <Switch
              checked={isActive}
              onChange={setIsActive}
              label="Plano ativo (visível na vitrine pública)"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Salvar plano" : "Criar plano"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
