"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Box,
  Check,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, EmptyState, Select, Switch } from "@/components/ui";
import {
  BURGER_LAYERS,
  BURGER_LAYER_GROUP_LABELS,
  BURGER_LAYER_LIST,
  BurgerViewer3D,
  DEFAULT_BURGER_LAYERS,
  type BurgerLayerGroup,
  type BurgerLayerId,
} from "@/features/visualizador-3d";
import { saveItemLayers3DAction } from "../services/items-actions";
import type { OwnerMenuItem } from "../types";

interface BurgerBuilderStudioProps {
  items: OwnerMenuItem[];
  has3DPlan: boolean;
  initialItemId?: string;
}

const GROUP_ORDER: BurgerLayerGroup[] = [
  "paes",
  "proteinas",
  "queijos",
  "extras",
  "molhos",
];

export function BurgerBuilderStudio({
  items,
  has3DPlan,
  initialItemId,
}: BurgerBuilderStudioProps) {
  const firstItem =
    items.find((i) => i.id === initialItemId) ?? items[0] ?? null;

  const [selectedId, setSelectedId] = useState<string>(firstItem?.id ?? "");
  const [layers, setLayers] = useState<BurgerLayerId[]>(
    firstItem && firstItem.layers_3d.length > 0
      ? firstItem.layers_3d
      : DEFAULT_BURGER_LAYERS,
  );
  const [has3d, setHas3d] = useState<boolean>(firstItem?.has_3d ?? true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) ?? null,
    [items, selectedId],
  );

  const handleSelectItem = (nextId: string) => {
    setSelectedId(nextId);
    setFeedback(null);
    const found = items.find((i) => i.id === nextId);
    if (found) {
      setLayers(
        found.layers_3d.length > 0 ? found.layers_3d : DEFAULT_BURGER_LAYERS,
      );
      setHas3d(found.has_3d || found.layers_3d.length > 0);
    }
  };

  const addLayer = (layerId: BurgerLayerId) => {
    if (layers.length >= 16) return;
    setLayers((prev) => {
      // Insere antes do pão topo se o último item já for um pão topo
      const last = prev[prev.length - 1];
      const isTopBun =
        last === "pao_brioche_topo" || last === "pao_australiano_topo";
      if (
        isTopBun &&
        layerId !== "pao_brioche_topo" &&
        layerId !== "pao_australiano_topo" &&
        layerId !== "pao_brioche_base" &&
        layerId !== "pao_australiano_base"
      ) {
        return [...prev.slice(0, -1), layerId, last];
      }
      return [...prev, layerId];
    });
  };

  const moveLayer = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= layers.length) return;
    setLayers((prev) => {
      const next = [...prev];
      const current = next[index];
      const swap = next[target];
      if (!current || !swap) return prev;
      next[index] = swap;
      next[target] = current;
      return next;
    });
  };

  const removeLayer = (index: number) => {
    setLayers((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async () => {
    if (!selectedItem) return;
    setSaving(true);
    setFeedback(null);
    try {
      const result = await saveItemLayers3DAction({
        itemId: selectedItem.id,
        has3d,
        layers3d: layers,
      });
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }
      setFeedback({
        type: "ok",
        text: `Modelo 3D salvo em "${selectedItem.name}".`,
      });
    } finally {
      setSaving(false);
    }
  };

  if (!has3DPlan) {
    return (
      <EmptyState
        icon={<Box className="h-6 w-6" aria-hidden="true" />}
        title="Visualizador 3D indisponível no seu plano"
        description="Solicite ao administrador a troca para um plano com visualizador 3D habilitado."
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Box className="h-6 w-6" aria-hidden="true" />}
        title="Cadastre um item antes de montar o 3D"
        description="Crie seu primeiro lanche na aba Itens e volte aqui para montar as camadas em 3D ao vivo."
        action={
          <Link
            href="/painel/itens"
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-primary-fg)]"
          >
            Ir para Itens
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Montador de Lanche 3D
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Monte e reordene as camadas com prévia em tempo real. As alterações
            aparecem direto no cardápio público.
          </p>
        </div>

        <Button
          onClick={handleSave}
          loading={saving}
          disabled={!selectedItem || layers.length === 0}
          leftIcon={<Save className="h-4 w-4" />}
        >
          Salvar modelo 3D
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

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <Card>
            <CardContent className="space-y-4 pt-5">
              <Select
                label="Item do cardápio"
                value={selectedId}
                onChange={(e) => handleSelectItem(e.target.value)}
                options={items.map((item) => ({
                  value: item.id,
                  label: item.has_3d ? `${item.name} (3D ativo)` : item.name,
                }))}
              />

              <Switch
                checked={has3d}
                onChange={setHas3d}
                label="Exibir este modelo 3D no cardápio público"
              />
            </CardContent>
          </Card>

          <BurgerViewer3D
            layers={layers}
            title={selectedItem?.name}
            heightClassName="h-80 sm:h-96"
          />

          <Card>
            <CardHeader className="flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base">
                  Pilha atual ({layers.length}/16)
                </CardTitle>
                <p className="text-xs text-[var(--text-muted)]">
                  Ordem exibida do topo para a base
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setLayers(DEFAULT_BURGER_LAYERS)}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Padrão
              </Button>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {layers.length === 0 ? (
                <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                  Adicione camadas ao lado para montar o lanche.
                </p>
              ) : (
                [...layers]
                  .map((id, originalIndex) => ({ id, originalIndex }))
                  .reverse()
                  .map(({ id, originalIndex }) => {
                    const spec = BURGER_LAYERS[id];
                    return (
                      <div
                        key={`${id}-${originalIndex}`}
                        className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2"
                      >
                        <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--text-primary)]">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full border border-white/20"
                            style={{ backgroundColor: spec.swatchColor }}
                            aria-hidden="true"
                          />
                          {spec.label}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveLayer(originalIndex, 1)}
                            disabled={originalIndex === layers.length - 1}
                            aria-label={`Subir ${spec.label}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLayer(originalIndex, -1)}
                            disabled={originalIndex === 0}
                            aria-label={`Descer ${spec.label}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeLayer(originalIndex)}
                            aria-label={`Remover ${spec.label}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">
                  Catálogo de ingredientes 3D
                </CardTitle>
                <Badge tone="neutral">{BURGER_LAYER_LIST.length} camadas</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {GROUP_ORDER.map((groupKey) => {
                const groupLayers = BURGER_LAYER_LIST.filter(
                  (spec) => spec.group === groupKey,
                );
                return (
                  <div key={groupKey}>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {BURGER_LAYER_GROUP_LABELS[groupKey]}
                    </h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {groupLayers.map((spec) => (
                        <button
                          key={spec.id}
                          type="button"
                          disabled={layers.length >= 16}
                          onClick={() => addLayer(spec.id)}
                          className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2.5 text-left text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] disabled:opacity-45 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 shrink-0 rounded-full border border-white/20"
                              style={{ backgroundColor: spec.swatchColor }}
                              aria-hidden="true"
                            />
                            {spec.label}
                          </span>
                          <Plus
                            className="h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]"
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
