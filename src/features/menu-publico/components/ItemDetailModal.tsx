"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import { Button, Modal, Textarea } from "@/components/ui";
import { BURGER_LAYERS, BurgerViewer3D } from "@/features/visualizador-3d";
import { formatCentsToBRL } from "@/lib/currency";
import type { PublicMenuItem } from "../types";

interface ItemDetailModalProps {
  item: PublicMenuItem | null;
  has3DViewer: boolean;
  onClose: () => void;
  onConfirmAdd: (item: PublicMenuItem, quantity: number, notes: string) => void;
}

export function ItemDetailModal({
  item,
  has3DViewer,
  onClose,
  onConfirmAdd,
}: ItemDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setQuantity(1);
    setNotes("");
  }, [item?.id]);

  if (!item) return null;

  const canShow3D = has3DViewer && item.has_3d && item.layers_3d.length > 0;
  const lineTotalCents = item.price_cents * quantity;

  const handleSubmit = () => {
    onConfirmAdd(item, quantity, notes);
    onClose();
  };

  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      title={item.name}
      description={formatCentsToBRL(item.price_cents)}
      size="lg"
    >
      <div className="space-y-5">
        {canShow3D ? (
          <BurgerViewer3D
            layers={item.layers_3d}
            title={item.name}
            imageUrl={item.image_url}
            heightClassName="h-64 sm:h-72"
          />
        ) : item.image_url ? (
          <div className="relative h-56 w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)]">
            <Image
              src={item.image_url}
              alt={item.name}
              fill
              sizes="(max-width: 640px) 100vw, 600px"
              className="object-cover"
            />
          </div>
        ) : null}

        {item.description ? (
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {item.description}
          </p>
        ) : null}

        {canShow3D ? (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Camadas do lanche (da base ao topo)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {item.layers_3d.map((layerId, idx) => (
                <span
                  key={`${layerId}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-full)] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: BURGER_LAYERS[layerId].swatchColor }}
                    aria-hidden="true"
                  />
                  {BURGER_LAYERS[layerId].label}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <Textarea
          label="Alguma observação?"
          placeholder="Ex.: ponto ao ponto, sem cebola roxa, molho à parte..."
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          maxLength={200}
        />

        <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex items-center gap-3 self-start rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Diminuir quantidade"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] cursor-pointer"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-6 text-center text-sm font-bold text-[var(--text-primary)]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Aumentar quantidade"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <Button size="lg" onClick={handleSubmit} className="sm:flex-1">
            Adicionar • {formatCentsToBRL(lineTotalCents)}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
