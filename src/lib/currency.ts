const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formata um valor inteiro em centavos para moeda brasileira (ex.: 3890 -> "R$ 38,90").
 */
export function formatCentsToBRL(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.round(cents) : 0;
  return brlFormatter.format(safeCents / 100);
}

/**
 * Converte uma entrada textual em reais (ex.: "38,90", "38.90", "R$ 38,90") para centavos inteiros.
 */
export function parseBRLToCents(input: string): number {
  const cleaned = input.replace(/[^\d,.-]/g, "").trim();
  if (!cleaned) return 0;

  const hasComma = cleaned.includes(",");
  const normalized = hasComma
    ? cleaned.replace(/\./g, "").replace(",", ".")
    : cleaned;

  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;

  return Math.round(parsed * 100);
}

/**
 * Formata centavos para exibição em campo numérico editável (ex.: 3890 -> "38,90").
 */
export function centsToInputValue(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.max(0, Math.round(cents)) : 0;
  return (safeCents / 100).toFixed(2).replace(".", ",");
}
