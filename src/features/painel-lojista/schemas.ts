import { z } from "zod";
import { BURGER_LAYERS, type BurgerLayerId } from "@/features/visualizador-3d";
import { centsSchema, hexColorSchema, whatsappSchema } from "@/lib/validation";

const VALID_LAYER_IDS = Object.keys(BURGER_LAYERS) as [
  BurgerLayerId,
  ...BurgerLayerId[],
];

const imageUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      value.startsWith("/api/uploads/") ||
      /^https?:\/\/.+/.test(value),
    "URL de imagem inválida.",
  )
  .nullable()
  .transform((value) => (value === "" ? null : value));

export const burgerLayerIdSchema = z.enum(VALID_LAYER_IDS);

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe o nome da categoria (mínimo 2 caracteres).")
    .max(60, "Nome muito longo (máximo 60 caracteres)."),
  description: z.string().trim().max(180, "Descrição muito longa.").default(""),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const menuItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe o nome do item (mínimo 2 caracteres).")
    .max(80, "Nome muito longo (máximo 80 caracteres)."),
  description: z.string().trim().max(400, "Descrição muito longa.").default(""),
  categoryId: z.string().uuid("Categoria inválida.").nullable(),
  priceCents: centsSchema,
  imageUrl: imageUrlSchema,
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  has3d: z.boolean().default(false),
  layers3d: z
    .array(burgerLayerIdSchema)
    .max(16, "Máximo de 16 camadas.")
    .default([]),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const itemLayersSchema = z.object({
  itemId: z.string().uuid("Item inválido."),
  has3d: z.boolean(),
  layers3d: z
    .array(burgerLayerIdSchema)
    .max(16, "Máximo de 16 camadas por lanche."),
});

const openingHourValue = z.string().trim().max(40, "Horário muito longo.");

export const storeSettingsSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Informe o nome da hamburgueria.")
      .max(80, "Nome muito longo."),
    tagline: z.string().trim().max(180, "Slogan muito longo.").default(""),
    whatsapp: whatsappSchema,
    logoUrl: imageUrlSchema,
    primaryColor: hexColorSchema,
    accentColor: hexColorSchema,
    address: z.string().trim().max(220, "Endereço muito longo.").default(""),
    deliveryEnabled: z.boolean(),
    pickupEnabled: z.boolean(),
    deliveryFeeCents: centsSchema,
    minOrderCents: centsSchema,
    estimatedTimeMin: z
      .number()
      .int("Informe minutos inteiros.")
      .min(5, "Tempo mínimo de 5 minutos.")
      .max(240, "Tempo máximo de 240 minutos."),
    openingHours: z.object({
      seg: openingHourValue.optional(),
      ter: openingHourValue.optional(),
      qua: openingHourValue.optional(),
      qui: openingHourValue.optional(),
      sex: openingHourValue.optional(),
      sab: openingHourValue.optional(),
      dom: openingHourValue.optional(),
    }),
  })
  .refine((data) => data.deliveryEnabled || data.pickupEnabled, {
    path: ["deliveryEnabled"],
    message: "Ative pelo menos uma modalidade: Entrega ou Retirada.",
  });
