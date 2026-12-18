import { z } from "zod";
import {
  centsSchema,
  emailSchema,
  slugSchema,
  whatsappSchema,
} from "@/lib/validation";

export const tenantStatusSchema = z.enum([
  "active",
  "trial",
  "suspended",
  "inactive",
]);

export const createTenantWithOwnerSchema = z.object({
  storeName: z
    .string()
    .trim()
    .min(2, "Informe o nome da hamburgueria.")
    .max(80, "Nome muito longo."),
  slug: slugSchema,
  whatsapp: whatsappSchema,
  planId: z.string().uuid("Selecione um plano válido."),
  status: tenantStatusSchema.default("active"),
  ownerName: z
    .string()
    .trim()
    .min(2, "Informe o nome do responsável.")
    .max(80, "Nome do responsável muito longo."),
  ownerEmail: emailSchema,
  ownerPassword: z
    .string()
    .min(8, "A senha inicial do lojista deve ter pelo menos 8 caracteres.")
    .max(72, "Senha muito longa."),
});

export const updateTenantPlanStatusSchema = z.object({
  tenantId: z.string().uuid("Loja inválida."),
  planId: z.string().uuid("Plano inválido."),
  status: tenantStatusSchema,
});

export const planSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe o nome do plano.")
    .max(60, "Nome muito longo."),
  slug: slugSchema,
  description: z.string().trim().max(240, "Descrição muito longa.").default(""),
  priceCents: centsSchema,
  maxItems: z
    .number({ message: "Informe um número válido." })
    .int("O limite deve ser um número inteiro.")
    .min(1, "O plano deve permitir pelo menos 1 item.")
    .max(5000, "Limite acima do permitido."),
  has3dViewer: z.boolean(),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0).max(999).default(0),
});
