"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { CartItem, PublicMenuItem } from "../types";

function getStorageKey(slug: string): string {
  return `bora-pedir:cart:${slug}`;
}

export function useCart(slug: string) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(getStorageKey(slug));
      if (saved) {
        const parsed = JSON.parse(saved) as unknown;
        if (Array.isArray(parsed)) {
          setItems(parsed as CartItem[]);
        }
      }
    } catch {
      // Ignora armazenamento corrompido ou indisponível
    } finally {
      setHydrated(true);
    }
  }, [slug]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(getStorageKey(slug), JSON.stringify(items));
    } catch {
      // Ignora erro de quota no navegador
    }
  }, [hydrated, items, slug]);

  const addItem = useCallback(
    (menuItem: PublicMenuItem, quantity = 1, notes = "") => {
      const normalizedNotes = notes.trim();
      const key = `${menuItem.id}::${normalizedNotes.toLowerCase()}`;

      setItems((prev) => {
        const existing = prev.find((entry) => entry.key === key);
        if (existing) {
          return prev.map((entry) =>
            entry.key === key
              ? { ...entry, quantity: entry.quantity + quantity }
              : entry,
          );
        }
        return [
          ...prev,
          {
            key,
            itemId: menuItem.id,
            name: menuItem.name,
            unitPriceCents: menuItem.price_cents,
            quantity,
            notes: normalizedNotes,
            imageUrl: menuItem.image_url,
          },
        ];
      });
    },
    [],
  );

  const updateQuantity = useCallback((key: string, nextQuantity: number) => {
    if (nextQuantity <= 0) {
      setItems((prev) => prev.filter((entry) => entry.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((entry) =>
        entry.key === key ? { ...entry, quantity: nextQuantity } : entry,
      ),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((entry) => entry.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const { totalCount, subtotalCents } = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    for (const item of items) {
      count += item.quantity;
      subtotal += item.unitPriceCents * item.quantity;
    }
    return { totalCount: count, subtotalCents: subtotal };
  }, [items]);

  return {
    items,
    totalCount,
    subtotalCents,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
}
