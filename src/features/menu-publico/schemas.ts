import { z } from "zod";
import { centsSchema } from "@/lib/validation";

export const checkoutSchema = z
  .object({
    customerName: z
      .string()
      .trim()
      .min(2, "Informe seu nome para identificar o pedido.")
      .max(80, "Nome muito longo."),
    deliveryType: z.enum(["delivery", "pickup"]),
    address: z.string().trim().max(240, "Endereço muito longo."),
    paymentMethod: z.enum(["Pix", "Cartão na entrega", "Dinheiro"]),
    changeFor: z.string().trim().max(40, "Valor de troco muito longo."),
    notes: z.string().trim().max(300, "Observação muito longa."),
  })
  .superRefine((data, ctx) => {
    if (data.deliveryType === "delivery" && data.address.trim().length < 6) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["address"],
        message: "Informe o endereço completo para entrega (rua, número e bairro).",
      });
    }
  });

export const recordOrderSchema = z.object({
  tenantId: z.string().uuid("Identificador da loja inválido."),
  totalCents: centsSchema,
  itemsCount: z.number().int().min(1).max(200),
  deliveryType: z.enum(["delivery", "pickup"]),
});
