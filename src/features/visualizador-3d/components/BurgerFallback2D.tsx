import Image from "next/image";
import { Layers } from "lucide-react";
import { BURGER_LAYERS } from "../catalog";
import type { BurgerLayerId } from "../types";

interface BurgerFallback2DProps {
  layers: BurgerLayerId[];
  title?: string;
  imageUrl?: string | null;
  reason?: string;
}

export function BurgerFallback2D({
  layers,
  title,
  imageUrl,
  reason,
}: BurgerFallback2DProps) {
  const orderedTopToBottom = [...layers].reverse();

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-5 text-center">
      {imageUrl ? (
        <div className="relative h-36 w-36 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-default)]">
          <Image
            src={imageUrl}
            alt={title ?? "Foto do lanche"}
            fill
            sizes="144px"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="flex w-full max-w-[200px] flex-col items-center gap-1.5" aria-hidden="true">
          {orderedTopToBottom.map((layerId, index) => {
            const spec = BURGER_LAYERS[layerId];
            return (
              <span
                key={`${layerId}-${index}`}
                style={{ backgroundColor: spec.swatchColor }}
                className="block h-3.5 w-full rounded-full border border-black/25 shadow-xs"
              />
            );
          })}
        </div>
      )}

      <div className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
          <Layers className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
          Visualização em camadas ({layers.length})
        </p>
        {reason ? (
          <p className="text-[11px] text-[var(--text-muted)]">{reason}</p>
        ) : null}
      </div>
    </div>
  );
}
