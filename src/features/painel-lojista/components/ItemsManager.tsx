"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  Box,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { Badge, Button, EmptyState } from "@/components/ui";
import { formatCentsToBRL } from "@/lib/currency";
import type { Plan } from "@/types/domain";
import {
  deleteMenuItemAction,
  toggleMenuItemAvailabilityAction,
} from "../services/items-actions";
import type { OwnerCategory, OwnerMenuItem } from "../types";
import { ItemFormModal } from "./ItemFormModal";

interface ItemsManagerProps {
  tenantId: string;
  plan: Plan;
  categories: OwnerCategory[];
  items: OwnerMenuItem[];
}

export function ItemsManager({
  tenantId,
  plan,
  categories,
  items,
}: ItemsManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<OwnerMenuItem | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const atLimit = items.length >= plan.max_items;
  const categoryNameById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories],
  );

  const filteredItems = useMemo(() => {
    if (filterCategory === "all") return items;
    if (filterCategory === "none") return items.filter((i) => !i.category_id);
    return items.filter((i) => i.category_id === filterCategory);
  }, [filterCategory, items]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item: OwnerMenuItem) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleToggleAvailable = async (item: OwnerMenuItem) => {
    setActionError(null);
    setBusyId(item.id);
    try {
      const result = await toggleMenuItemAvailabilityAction(
        item.id,
        !item.is_available,
      );
      if (!result.ok) setActionError(result.error);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: OwnerMenuItem) => {
    const confirmed = window.confirm(
      `Excluir "${item.name}" permanentemente do cardápio?`,
    );
    if (!confirmed) return;

    setActionError(null);
    setBusyId(item.id);
    try {
      const result = await deleteMenuItemAction(item.id);
      if (!result.ok) setActionError(result.error);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Itens do Cardápio
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {items.length} de {plan.max_items} itens usados no plano{" "}
            <strong className="text-[var(--text-primary)]">{plan.name}</strong>.
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          disabled={atLimit}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          Novo item
        </Button>
      </div>

      {atLimit ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[rgba(227,160,8,0.35)] bg-[var(--status-warning-soft)] px-4 py-3 text-sm text-[#f7d279]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Você atingiu o limite de <strong>{plan.max_items} itens</strong> do
            plano {plan.name}. Exclua um item ou solicite mudança de plano ao
            administrador para adicionar mais.
          </p>
        </div>
      ) : null}

      {actionError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-[rgba(224,82,82,0.35)] bg-[var(--status-danger-soft)] px-4 py-3 text-sm text-[#ffb3b3]"
        >
          {actionError}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterCategory("all")}
          className={
            filterCategory === "all"
              ? "rounded-[var(--radius-full)] bg-[var(--brand-primary)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary-fg)] cursor-pointer"
              : "rounded-[var(--radius-full)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--text-secondary)] cursor-pointer"
          }
        >
          Todos ({items.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilterCategory(cat.id)}
            className={
              filterCategory === cat.id
                ? "rounded-[var(--radius-full)] bg-[var(--brand-primary)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary-fg)] cursor-pointer"
                : "rounded-[var(--radius-full)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--text-secondary)] cursor-pointer"
            }
          >
            {cat.name}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" aria-hidden="true" />}
          title="Nenhum item nesta visualização"
          description="Crie seu primeiro lanche, acompanhamento ou bebida para começar a receber pedidos."
          action={
            !atLimit ? (
              <Button onClick={handleOpenCreate} leftIcon={<Plus className="h-4 w-4" />}>
                Cadastrar primeiro item
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]">
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <UtensilsCrossed
                      className="h-5 w-5 text-[var(--text-muted)]"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[var(--text-primary)]">
                      {item.name}
                    </h2>
                    {!item.is_available ? (
                      <Badge tone="warning">Oculto</Badge>
                    ) : null}
                    {item.has_3d && item.layers_3d.length > 0 ? (
                      <Badge tone="accent">
                        <Box className="h-3 w-3" aria-hidden="true" />
                        3D ({item.layers_3d.length})
                      </Badge>
                    ) : null}
                    {item.category_id && categoryNameById.has(item.category_id) ? (
                      <Badge tone="neutral">
                        {categoryNameById.get(item.category_id)}
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {item.description || "Sem descrição cadastrada."}
                  </p>
                  <p className="mt-1.5 font-[family-name:var(--font-display)] text-sm font-bold text-[var(--brand-accent)]">
                    {formatCentsToBRL(item.price_cents)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {plan.has_3d_viewer ? (
                  <Link
                    href={`/painel/montador?item=${item.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[rgba(247,241,232,0.06)]"
                  >
                    <Box className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
                    3D
                  </Link>
                ) : null}

                <Button
                  size="sm"
                  variant="outline"
                  disabled={busyId === item.id}
                  onClick={() => handleToggleAvailable(item)}
                  leftIcon={
                    item.is_available ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )
                  }
                >
                  {item.is_available ? "Ocultar" : "Exibir"}
                </Button>

                <Button
                  size="sm"
                  variant="secondary"
                  disabled={busyId === item.id}
                  onClick={() => handleOpenEdit(item)}
                  leftIcon={<Pencil className="h-3.5 w-3.5" />}
                >
                  Editar
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busyId === item.id}
                  onClick={() => handleDelete(item)}
                  aria-label={`Excluir ${item.name}`}
                >
                  <Trash2 className="h-4 w-4 text-[var(--status-danger)]" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ItemFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        tenantId={tenantId}
        has3DPlan={plan.has_3d_viewer}
        categories={categories}
        editingItem={editingItem}
      />
    </div>
  );
}
