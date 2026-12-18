"use client";

import { useState } from "react";
import { Box, Eye, Plus } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { BURGER_LAYERS, BurgerViewer3D } from "@/features/visualizador-3d";
import { formatCentsToBRL } from "@/lib/currency";
import type { PublicMenuItem } from "../types";

interface Featured3DShowcaseProps {
  items: PublicMenuItem[];
  paused: boolean;
  onSelectItem: (item: PublicMenuItem) => void;
  onQuickAdd: (item: PublicMenuItem) => void;
}

export function Featured3DShowcase({
  items,
  paused,
  onSelectItem,
  onQuickAdd,
}: Featured3DShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex < items.length ? activeIndex : 0;
  const current = items[safeIndex];

  if (!current) return null;

  return (
    <section
      aria-label="Destaque interativo em 3D"
      className="mx-auto max-w-5xl px-4 pt-6 sm:px-6"
    >
      <div className="grid gap-5 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:grid-cols-12 sm:items-center sm:p-6">
        <div className="sm:col-span-6">
          <BurgerViewer3D
            layers={current.layers_3d}
            title={current.name}
            imageUrl={current.image_url}
            paused={paused}
            heightClassName="h-64 sm:h-80"
          />
        </div>

        <div className="flex flex-col justify-between gap-4 sm:col-span-6">
          <div>
            <Badge tone="brand">
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              Destaque 3D da casa
            </Badge>
            <h2 className="mt-3 text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
              {current.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {current.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {current.layers_3d.map((layerId, idx) => (
                <span
                  key={`${layerId}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: BURGER_LAYERS[layerId].swatchColor }}
                    aria-hidden="true"
                  />
                  {BURGER_LAYERS[layerId].shortLabel}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Preço</p>
                <p className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--text-primary)]">
                  {formatCentsToBRL(current.price_cents)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectItem(current)}
                  leftIcon={<Eye className="h-4 w-4" />}
                >
                  Detalhes
                </Button>
                <Button
                  size="sm"
                  onClick={() => onQuickAdd(current)}
                  leftIcon={<Plus className="h-4 w-4" />}
                >
                  Adicionar
                </Button>
              </div>
            </div>

            {items.length > 1 ? (
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Alternar lanche em 3D">
                {items.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIndex}
                    onClick={() => setActiveIndex(idx)}
                    className={
                      idx === safeIndex
                        ? "rounded-[var(--radius-full)] bg-[var(--brand-primary)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary-fg)] cursor-pointer"
                        : "rounded-[var(--radius-full)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    }
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
