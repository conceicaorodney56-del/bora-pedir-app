import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "O slug deve ter pelo menos 3 caracteres.")
  .max(60, "O slug deve ter no máximo 60 caracteres.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use apenas letras minúsculas, números e hífens (ex.: brasa-blend).",
  );

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Informe uma cor hexadecimal válida (ex.: #E85D2A).");

export const whatsappSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/\D/g, ""))
  .refine(
    (digits) => digits.length >= 10 && digits.length <= 13,
    "Informe um número de WhatsApp válido com DDD (10 a 13 dígitos).",
  );

export const centsSchema = z
  .number({ message: "Informe um valor numérico válido." })
  .int("O valor deve estar em centavos inteiros.")
  .min(0, "O valor não pode ser negativo.")
  .max(10_000_000, "Valor acima do limite permitido.");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Informe um e-mail válido.");

export function formatZodError(error: z.ZodError): {
  message: string;
  fieldErrors: Record<string, string[]>;
} {
  const flattened = error.flatten();
  const fieldErrors: Record<string, string[]> = {};

  for (const [key, messages] of Object.entries(flattened.fieldErrors)) {
    if (messages && messages.length > 0) {
      fieldErrors[key] = messages;
    }
  }

  const firstFieldMessage = Object.values(fieldErrors)[0]?.[0];
  const message =
    flattened.formErrors[0] ??
    firstFieldMessage ??
    "Verifique os campos destacados e tente novamente.";

  return { message, fieldErrors };
}
