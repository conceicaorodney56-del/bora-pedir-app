"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { hasPublicSupabaseEnv } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { emailSchema, formatZodError } from "@/lib/validation";
import type { ActionResult } from "@/types/domain";

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres."),
  next: z.string().optional(),
});

export interface SignInInput {
  email: string;
  password: string;
  next?: string;
}

function resolveSafeRedirect(
  role: "owner" | "super_admin",
  nextPath?: string,
): string {
  const defaultTarget = role === "super_admin" ? "/admin" : "/painel";
  if (!nextPath || !nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return defaultTarget;
  }
  if (role === "super_admin" && nextPath.startsWith("/admin")) {
    return nextPath;
  }
  if (role === "owner" && nextPath.startsWith("/painel")) {
    return nextPath;
  }
  return defaultTarget;
}

export async function signInAction(
  input: SignInInput,
): Promise<ActionResult<never>> {
  if (!hasPublicSupabaseEnv()) {
    return {
      ok: false,
      error: "Supabase não configurado em .env.local.",
    };
  }

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    const { message, fieldErrors } = formatZodError(parsed.error);
    return { ok: false, error: message, fieldErrors };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      error: "E-mail ou senha incorretos. Confira seus dados e tente novamente.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, tenant_id")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error:
        "Conta autenticada, mas sem perfil configurado na tabela profiles. Fale com o administrador.",
    };
  }

  if (profile.role === "owner" && !profile.tenant_id) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error:
        "Sua conta de lojista ainda não está vinculada a uma hamburgueria.",
    };
  }

  redirect(resolveSafeRedirect(profile.role, parsed.data.next));
}

export async function signOutAction(): Promise<void> {
  if (hasPublicSupabaseEnv()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  redirect("/entrar");
}
