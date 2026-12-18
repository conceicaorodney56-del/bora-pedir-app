"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { Search, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { EmptyState } from "@/components/ui";
import { formatCentsToBRL } from "@/lib/currency";
import { useCart } from "../hooks/useCart";
import type { PublicMenuData, PublicMenuItem } from "../types";
import { CartDrawer } from "./CartDrawer";
import { Featured3DShowcase } from "./Featured3DShowcase";
import { ItemDetailModal } from "./ItemDetailModal";
import { MenuItemCard } from "./MenuItemCard";
import { StoreHeader } from "./StoreHeader";

interface PublicMenuClientProps {
  data: PublicMenuData;
}

export function PublicMenuClient({ data }: PublicMenuClientProps) {
  const { tenant, openingHours, has3DViewer, categories, items } = data;
  const cart = useCart(tenant.slug);

  const [activeCategoryId, setActiveCategoryId] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItem, setSelectedItem] = useState<PublicMenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const showcase3DItems = useMemo(() => {
    if (!has3DViewer) return [];
    const with3D = items.filter((item) => item.has_3d && item.layers_3d.length > 0);
    const featured = with3D.filter((item) => item.is_featured);
    return featured.length > 0 ? featured : with3D.slice(0, 3);
  }, [has3DViewer, items]);

  const filteredSections = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch = (item: PublicMenuItem) => {
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    };

    const categoriesToShow =
      activeCategoryId === "all"
        ? categories
        : categories.filter((c) => c.id === activeCategoryId);

    const sections = categoriesToShow
      .map((category) => ({
        id: category.id,
        name: category.name,
        description: category.description,
        items: items.filter(
          (item) => item.category_id === category.id && matchesSearch(item),
        ),
      }))
      .filter((section) => section.items.length > 0);

    if (activeCategoryId === "all") {
      const uncategorized = items.filter(
        (item) => !item.category_id && matchesSearch(item),
      );
      if (uncategorized.length > 0) {
        sections.push({
          id: "outros",
          name: "Outros itens",
          description: "",
          items: uncategorized,
        });
      }
    }

    return sections;
  }, [activeCategoryId, categories, items, searchTerm]);

  const handleAddItem = (item: PublicMenuItem, quantity = 1, notes = "") => {
    cart.addItem(item, quantity, notes);
    setFeedback(`${item.name} adicionado à sacola.`);
    window.setTimeout(() => {
      setFeedback((prev) =>
        prev === `${item.name} adicionado à sacola.` ? null : prev,
      );
    }, 2200);
  };

  const themeStyle = {
    "--brand-primary": tenant.primary_color,
    "--brand-accent": tenant.accent_color,
  } as CSSProperties;

  return (
    <div style={themeStyle} className="min-h-dvh pb-28 sm:pb-14">
      <StoreHeader
        tenant={tenant}
        openingHours={openingHours}
        cartCount={cart.totalCount}
        cartSubtotalCents={cart.subtotalCents}
        onOpenCart={() => setCartOpen(true)}
      />

      {showcase3DItems.length > 0 ? (
        <Featured3DShowcase
          items={showcase3DItems}
          paused={Boolean(selectedItem) || cartOpen}
          onSelectItem={setSelectedItem}
          onQuickAdd={(item) => handleAddItem(item, 1)}
        />
      ) : null}

      <div className="sticky top-0 z-20 mt-6 border-y border-[var(--border-subtle)] bg-[rgba(15,13,11,0.92)] backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div
            role="tablist"
            aria-label="Categorias do cardápio"
            className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategoryId === "all"}
              onClick={() => setActiveCategoryId("all")}
              className={
                activeCategoryId === "all"
                  ? "shrink-0 rounded-[var(--radius-full)] bg-[var(--brand-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-primary-fg)] cursor-pointer"
                  : "shrink-0 rounded-[var(--radius-full)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              }
            >
              Todos
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={activeCategoryId === category.id}
                onClick={() => setActiveCategoryId(category.id)}
                className={
                  activeCategoryId === category.id
                    ? "shrink-0 rounded-[var(--radius-full)] bg-[var(--brand-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-primary-fg)] cursor-pointer"
                    : "shrink-0 rounded-[var(--radius-full)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                }
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar no cardápio..."
              aria-label="Buscar itens no cardápio"
              className="h-9 w-full rounded-[var(--radius-full)] border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl space-y-10 px-4 pt-8 sm:px-6">
        {filteredSections.length === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed className="h-6 w-6" aria-hidden="true" />}
            title="Nenhum item encontrado"
            description="Tente limpar a busca ou escolher outra categoria do cardápio."
          />
        ) : (
          filteredSections.map((section) => (
            <section key={section.id} aria-labelledby={`cat-${section.id}`}>
              <div className="mb-4">
                <h2
                  id={`cat-${section.id}`}
                  className="text-xl font-extrabold text-[var(--text-primary)] sm:text-2xl"
                >
                  {section.name}
                </h2>
                {section.description ? (
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {section.description}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {section.items.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    show3DBadge={has3DViewer}
                    onOpenDetail={setSelectedItem}
                    onQuickAdd={(picked) => handleAddItem(picked, 1)}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 top-20 z-40 -translate-x-1/2 rounded-[var(--radius-full)] border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-[var(--shadow-md)]"
        >
          {feedback}
        </div>
      ) : null}

      {cart.totalCount > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[rgba(15,13,11,0.95)] p-3 backdrop-blur-md sm:hidden">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex h-12 w-full items-center justify-between rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-primary-fg)] shadow-[var(--shadow-md)] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Ver sacola ({cart.totalCount})
            </span>
            <span>{formatCentsToBRL(cart.subtotalCents)}</span>
          </button>
        </div>
      ) : null}

      <ItemDetailModal
        item={selectedItem}
        has3DViewer={has3DViewer}
        onClose={() => setSelectedItem(null)}
        onConfirmAdd={handleAddItem}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        tenant={tenant}
        items={cart.items}
        totalCount={cart.totalCount}
        subtotalCents={cart.subtotalCents}
        onUpdateQuantity={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onClearCart={cart.clearCart}
      />
    </div>
  );
}
