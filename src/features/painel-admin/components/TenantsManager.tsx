"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, ExternalLink, Plus, Search, Store } from "lucide-react";
import { Badge, Button, EmptyState, Select } from "@/components/ui";
import { TENANT_STATUS_LABELS, type Plan, type TenantStatus } from "@/types/domain";
import { updateTenantPlanStatusAction } from "../services/tenants-actions";
import type { AdminTenantRow } from "../types";
import { CreateTenantModal } from "./CreateTenantModal";

interface TenantsManagerProps {
  rows: AdminTenantRow[];
  plans: Plan[];
}

const STATUS_TONE: Record<
  TenantStatus,
  "success" | "accent" | "warning" | "neutral"
> = {
  active: "success",
  trial: "accent",
  suspended: "warning",
  inactive: "neutral",
};

const STATUS_OPTIONS = (
  ["active", "trial", "suspended", "inactive"] as TenantStatus[]
).map((value) => ({
  value,
  label: TENANT_STATUS_LABELS[value],
}));

export function TenantsManager({ rows, plans }: TenantsManagerProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [planFilter, setPlanFilter] = useState<string>("all");
  const [createOpen, setCreateOpen] = useState(false);

  const [drafts, setDrafts] = useState<
    Record<string, { planId: string; status: TenantStatus }>
  >({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter !== "all" && row.tenant.status !== statusFilter) {
        return false;
      }
      if (planFilter !== "all" && row.tenant.plan_id !== planFilter) {
        return false;
      }
      if (!query) return true;
      return (
        row.tenant.name.toLowerCase().includes(query) ||
        row.tenant.slug.toLowerCase().includes(query) ||
        (row.ownerEmail?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [planFilter, rows, search, statusFilter]);

  const getDraft = (row: AdminTenantRow) =>
    drafts[row.tenant.id] ?? {
      planId: row.tenant.plan_id,
      status: row.tenant.status,
    };

  const updateDraft = (
    row: AdminTenantRow,
    patch: Partial<{ planId: string; status: TenantStatus }>,
  ) => {
    const current = getDraft(row);
    setDrafts((prev) => ({
      ...prev,
      [row.tenant.id]: { ...current, ...patch },
    }));
  };

  const handleSaveRow = async (row: AdminTenantRow) => {
    const draft = getDraft(row);
    setSavingId(row.tenant.id);
    setFeedback(null);
    try {
      const result = await updateTenantPlanStatusAction({
        tenantId: row.tenant.id,
        planId: draft.planId,
        status: draft.status,
      });

      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        return;
      }

      setDrafts((prev) => {
        const next = { ...prev };
        delete next[row.tenant.id];
        return next;
      });
      setFeedback({
        type: "ok",
        text: `Loja "${row.tenant.name}" atualizada.`,
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Lojas Cadastradas
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {rows.length} hamburgueria(s) na plataforma. Crie novas contas ou
            altere planos e status.
          </p>
        </div>

        <Button
          onClick={() => setCreateOpen(true)}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          Nova loja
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

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar nome, slug ou e-mail..."
            aria-label="Buscar lojas"
            className="h-11 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <Select
          aria-label="Filtrar por status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: "all", label: "Todos os status" },
            ...STATUS_OPTIONS,
          ]}
        />

        <Select
          aria-label="Filtrar por plano"
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          options={[
            { value: "all", label: "Todos os planos" },
            ...plans.map((plan) => ({ value: plan.id, label: plan.name })),
          ]}
        />
      </div>

      {filteredRows.length === 0 ? (
        <EmptyState
          icon={<Store className="h-6 w-6" aria-hidden="true" />}
          title="Nenhuma loja encontrada"
          description="Ajuste os filtros ou crie a primeira hamburgueria."
        />
      ) : (
        <div className="space-y-3">
          {filteredRows.map((row) => {
            const draft = getDraft(row);
            const dirty =
              draft.planId !== row.tenant.plan_id ||
              draft.status !== row.tenant.status;

            return (
              <div
                key={row.tenant.id}
                className="flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:flex-row lg:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[var(--text-primary)]">
                      {row.tenant.name}
                    </h2>
                    <Badge tone={STATUS_TONE[row.tenant.status]}>
                      {TENANT_STATUS_LABELS[row.tenant.status]}
                    </Badge>
                    <Link
                      href={`/${row.tenant.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-accent)] hover:underline"
                    >
                      /{row.tenant.slug}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)]">
                    Dono:{" "}
                    <strong className="text-[var(--text-primary)]">
                      {row.ownerEmail ?? "Sem dono vinculado"}
                    </strong>{" "}
                    • Itens: {row.itemCount}/{row.planMaxItems}
                  </p>
                </div>

                <div className="flex flex-wrap items-end gap-2">
                  <div className="w-44">
                    <Select
                      aria-label={`Plano da loja ${row.tenant.name}`}
                      value={draft.planId}
                      onChange={(e) =>
                        updateDraft(row, { planId: e.target.value })
                      }
                      options={plans.map((plan) => ({
                        value: plan.id,
                        label: plan.name,
                      }))}
                    />
                  </div>

                  <div className="w-36">
                    <Select
                      aria-label={`Status da loja ${row.tenant.name}`}
                      value={draft.status}
                      onChange={(e) =>
                        updateDraft(row, {
                          status: e.target.value as TenantStatus,
                        })
                      }
                      options={STATUS_OPTIONS}
                    />
                  </div>

                  <Button
                    size="md"
                    variant={dirty ? "primary" : "secondary"}
                    disabled={!dirty}
                    loading={savingId === row.tenant.id}
                    onClick={() => handleSaveRow(row)}
                  >
                    Aplicar
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CreateTenantModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        plans={plans}
        onCreated={(msg) => setFeedback({ type: "ok", text: msg })}
      />
    </div>
  );
}
