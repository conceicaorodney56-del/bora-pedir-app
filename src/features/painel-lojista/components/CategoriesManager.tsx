"use client";

import { useState } from "react";
import { FolderKanban, Pencil, Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Switch,
  Textarea,
} from "@/components/ui";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "../services/categories-actions";
import type { OwnerCategory } from "../types";

interface CategoriesManagerProps {
  categories: OwnerCategory[];
}

export function CategoriesManager({ categories }: CategoriesManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<OwnerCategory | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setSortOrder(categories.length + 1);
    setIsActive(true);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (category: OwnerCategory) => {
    setEditing(category);
    setName(category.name);
    setDescription(category.description);
    setSortOrder(category.sort_order);
    setIsActive(category.is_active);
    setError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = { name, description, sortOrder, isActive };
      const result = editing
        ? await updateCategoryAction(editing.id, payload)
        : await createCategoryAction(payload);

      if (!result.ok) {
        setError(result.error);
        return;
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category: OwnerCategory) => {
    if (
      !window.confirm(
        `Excluir a categoria "${category.name}"? Os itens vinculados não serão apagados.`,
      )
    ) {
      return;
    }
    const result = await deleteCategoryAction(category.id);
    if (!result.ok) setError(result.error);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Categorias
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Organize as seções do seu cardápio na ordem que seus clientes veem.
          </p>
        </div>

        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Nova categoria
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" aria-hidden="true" />}
          title="Nenhuma categoria criada"
          description="Crie categorias como Artesanais, Smash Burgers, Acompanhamentos e Bebidas."
          action={
            <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
              Criar primeira categoria
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[var(--text-muted)]">
                    #{category.sort_order}
                  </span>
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    {category.name}
                  </h2>
                  {!category.is_active ? (
                    <Badge tone="warning">Oculta</Badge>
                  ) : null}
                </div>
                {category.description ? (
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {category.description}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => openEdit(category)}
                  leftIcon={<Pencil className="h-3.5 w-3.5" />}
                >
                  Editar
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDelete(category)}
                  aria-label={`Excluir categoria ${category.name}`}
                >
                  <Trash2 className="h-4 w-4 text-[var(--status-danger)]" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Editar categoria" : "Nova categoria"}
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

          <Input
            label="Nome da categoria"
            required
            placeholder="Ex.: Artesanais na Brasa"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Textarea
            label="Descrição curta (opcional)"
            placeholder="Subtítulo exibido abaixo do nome da seção"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <Input
            label="Ordem de exibição"
            type="number"
            min={0}
            max={999}
            value={String(sortOrder)}
            onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
          />

          <Switch
            checked={isActive}
            onChange={setIsActive}
            label="Categoria visível"
            description="Categorias ocultas não aparecem no cardápio público."
          />

          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Salvar" : "Criar categoria"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
