"use client";

import { useEffect, useState } from "react";
import { Button, Input, Modal, Select, Switch, Textarea } from "@/components/ui";
import { DEFAULT_BURGER_LAYERS } from "@/features/visualizador-3d";
import { centsToInputValue, parseBRLToCents } from "@/lib/currency";
import {
  createMenuItemAction,
  updateMenuItemAction,
} from "../services/items-actions";
import type { OwnerCategory, OwnerMenuItem } from "../types";
import { ImageUploader } from "./ImageUploader";

interface ItemFormModalProps {
  open: boolean;
  onClose: () => void;
  tenantId: string;
  has3DPlan: boolean;
  categories: OwnerCategory[];
  editingItem: OwnerMenuItem | null;
}

export function ItemFormModal({
  open,
  onClose,
  tenantId,
  has3DPlan,
  categories,
  editingItem,
}: ItemFormModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [priceText, setPriceText] = useState("35,00");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [has3d, setHas3d] = useState(false);
  const [sortOrder, setSortOrder] = useState(0);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!open) return;
    setError(null);
    setFieldErrors({});
    if (editingItem) {
      setName(editingItem.name);
      setDescription(editingItem.description);
      setCategoryId(editingItem.category_id ?? "");
      setPriceText(centsToInputValue(editingItem.price_cents));
      setImageUrl(editingItem.image_url);
      setIsAvailable(editingItem.is_available);
      setIsFeatured(editingItem.is_featured);
      setHas3d(editingItem.has_3d);
      setSortOrder(editingItem.sort_order);
    } else {
      setName("");
      setDescription("");
      setCategoryId(categories[0]?.id ?? "");
      setPriceText("35,00");
      setImageUrl(null);
      setIsAvailable(true);
      setIsFeatured(false);
      setHas3d(false);
      setSortOrder(0);
    }
  }, [categories, editingItem, open]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setSaving(true);

    const layers3d = has3d
      ? editingItem && editingItem.layers_3d.length > 0
        ? editingItem.layers_3d
        : DEFAULT_BURGER_LAYERS
      : editingItem?.layers_3d ?? [];

    const payload = {
      name,
      description,
      categoryId: categoryId || null,
      priceCents: parseBRLToCents(priceText),
      imageUrl,
      isAvailable,
      isFeatured,
      has3d: has3DPlan ? has3d : false,
      layers3d,
      sortOrder,
    };

    try {
      const result = editingItem
        ? await updateMenuItemAction(editingItem.id, payload)
        : await createMenuItemAction(payload);

      if (!result.ok) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingItem ? "Editar item" : "Novo item do cardápio"}
      description="Defina preço em reais (salvo em centavos), foto e visibilidade."
      size="lg"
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
            label="Nome do item"
            required
            placeholder="Ex.: Brasa Clássico 180g"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={fieldErrors.name?.[0]}
          />

          <Select
            label="Categoria"
            placeholder="Sem categoria"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            options={categories.map((cat) => ({ value: cat.id, label: cat.name }))}
          />
        </div>

        <Textarea
          label="Descrição"
          placeholder="Ingredientes, ponto da carne, acompanhamentos..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={fieldErrors.description?.[0]}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Preço (R$)"
            required
            inputMode="decimal"
            placeholder="38,90"
            value={priceText}
            onChange={(e) => setPriceText(e.target.value)}
            hint="Digite em reais, ex.: 38,90"
            error={fieldErrors.priceCents?.[0]}
          />

          <Input
            label="Ordem de exibição"
            type="number"
            min={0}
            max={999}
            value={String(sortOrder)}
            onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
          />
        </div>

        <ImageUploader
          tenantId={tenantId}
          folder="items"
          label="Foto do item (opcional)"
          value={imageUrl}
          onChange={setImageUrl}
        />

        <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
          <Switch
            checked={isAvailable}
            onChange={setIsAvailable}
            label="Disponível no cardápio"
            description="Desative para ocultar temporariamente sem excluir o item."
          />
          <Switch
            checked={isFeatured}
            onChange={setIsFeatured}
            label="Destacar na vitrine"
            description="Prioriza este lanche no destaque 3D do topo."
          />
          {has3DPlan ? (
            <Switch
              checked={has3d}
              onChange={setHas3d}
              label="Ativar modelo 3D"
              description="Depois você pode personalizar cada camada no Montador 3D."
            />
          ) : null}
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            {editingItem ? "Salvar alterações" : "Criar item"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
