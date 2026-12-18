import type { DeliveryType } from "@/types/domain";
import { formatCentsToBRL } from "./currency";

export interface WhatsappOrderItem {
  name: string;
  quantity: number;
  unitPriceCents: number;
  notes?: string;
}

export interface WhatsappOrderPayload {
  storeName: string;
  customerName: string;
  deliveryType: DeliveryType;
  address?: string;
  paymentMethod: string;
  changeFor?: string;
  notes?: string;
  items: WhatsappOrderItem[];
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
}

export function sanitizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function formatWhatsappDisplay(raw: string): string {
  const digits = sanitizeWhatsappNumber(raw);
  if (digits.length === 13 && digits.startsWith("55")) {
    return `+55 (${digits.slice(2, 4)}) ${digits.slice(4, 9)}-${digits.slice(9)}`;
  }
  if (digits.length === 12 && digits.startsWith("55")) {
    return `+55 (${digits.slice(2, 4)}) ${digits.slice(4, 8)}-${digits.slice(8)}`;
  }
  return raw;
}

export function buildWhatsappOrderMessage(payload: WhatsappOrderPayload): string {
  const lines: string[] = [
    `*Novo pedido — ${payload.storeName}*`,
    "",
    `*Cliente:* ${payload.customerName}`,
    `*Modalidade:* ${payload.deliveryType === "delivery" ? "Entrega" : "Retirada no balcão"}`,
  ];

  if (payload.deliveryType === "delivery" && payload.address) {
    lines.push(`*Endereço:* ${payload.address}`);
  }

  lines.push("", "*Itens do pedido:*");

  for (const item of payload.items) {
    const lineTotal = formatCentsToBRL(item.unitPriceCents * item.quantity);
    lines.push(`• ${item.quantity}x ${item.name} — ${lineTotal}`);
    if (item.notes?.trim()) {
      lines.push(`   _Obs.: ${item.notes.trim()}_`);
    }
  }

  lines.push("");
  lines.push(`Subtotal: ${formatCentsToBRL(payload.subtotalCents)}`);

  if (payload.deliveryType === "delivery") {
    lines.push(
      `Taxa de entrega: ${
        payload.deliveryFeeCents > 0
          ? formatCentsToBRL(payload.deliveryFeeCents)
          : "Grátis"
      }`,
    );
  }

  lines.push(`*Total: ${formatCentsToBRL(payload.totalCents)}*`);
  lines.push(`*Pagamento:* ${payload.paymentMethod}`);

  if (payload.changeFor?.trim()) {
    lines.push(`*Troco para:* ${payload.changeFor.trim()}`);
  }

  if (payload.notes?.trim()) {
    lines.push(`*Observações gerais:* ${payload.notes.trim()}`);
  }

  lines.push("", "_Pedido enviado via Bora Pedir_");
  return lines.join("\n");
}

export function buildWhatsappOrderUrl(
  storeWhatsapp: string,
  payload: WhatsappOrderPayload,
): string {
  const phone = sanitizeWhatsappNumber(storeWhatsapp);
  const text = encodeURIComponent(buildWhatsappOrderMessage(payload));
  return `https://wa.me/${phone}?text=${text}`;
}
