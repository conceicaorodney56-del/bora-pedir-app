"use client";

import Image from "next/image";
import { Box, Plus, UtensilsCrossed } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { formatCentsToBRL } from "@/lib/currency";
import type { PublicMenuItem } from "../types";

interface MenuItemCardProps {
  item: PublicMenuItem;
  show3DBadge: boolean;
  onOpenDetail: (item: PublicMenuItem) => void;
  onQuickAdd: (item: PublicMenuItem) => void;
}

export function MenuItemCard({
  item,
  show3DBadge,
  onOpenDetail,
  onQuickAdd,
}: MenuItemCardProps) {
  return (
    <article className="group flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-default)]">
      <div className="flex gap-3.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {item.name}
            </h3>
            {show3DBadge && item.has_3d && item.layers_3d.length > 0 ? (
              <Badge tone="accent">
                <Box className="h-3 w-3" aria-hidden="true" />
                3D
              </Badge>
            ) : null}
          </div>

          {item.description ? (
            <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              {item.description}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(item)}
          aria-label={`Ver detalhes de ${item.name}`}
          className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] cursor-pointer"
        >
          {item.image_url ? (
            <Image
              src={item.image_url}
              alt={item.name}
              fill
              sizes="96px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 text-[var(--brand-accent)]">
              {show3DBadge && item.has_3d && item.layers_3d.length > 0 ? (
                <>
                  <Box className="h-6 w-6" aria-hidden="true" />
                  <span className="text-[10px] font-semibold text-[var(--text-secondary)]">
                    Abrir 3D
                  </span>
                </>
              ) : (
                <UtensilsCrossed className="h-5 w-5 text-[var(--text-muted)]" aria-hidden="true" />
              )}
            </div>
          )}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
        <span className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[var(--text-primary)]">
          {formatCentsToBRL(item.price_cents)}
        </span>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenDetail(item)}
          >
            {show3DBadge && item.has_3d && item.layers_3d.length > 0
              ? "Ver em 3D"
              : "Detalhes"}
          </Button>
          <Button
            size="sm"
            onClick={() => onQuickAdd(item)}
            aria-label={`Adicionar ${item.name} à sacola`}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Pedir
          </Button>
        </div>
      </div>
    </article>
  );
}
