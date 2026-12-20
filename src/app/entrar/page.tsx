import Link from "next/link";
import { redirect } from "next/navigation";
import { Flame, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { DemoLoginButtons } from "@/components/auth/DemoLoginButtons";
import { FirstAdminSetupForm } from "@/components/auth/FirstAdminSetupForm";
import { LoginForm } from "@/components/auth/LoginForm";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { getCurrentAuthContext, hasAnySuperAdmin } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  "d1-nao-configurado":
    "O banco D1 ainda não está conectado — use o modo demonstração abaixo para explorar.",
  "sem-loja":
    "Sua conta ainda não está vinculada a nenhuma hamburgueria. Fale com o administrador.",
  "loja-nao-encontrada":
    "A loja vinculada ao seu perfil não foi encontrada.",
  "plano-nao-encontrado":
    "O plano da sua loja não foi localizado. Contate o suporte.",
};

interface EntrarPageProps {
  searchParams: Promise<{ erro?: string; next?: string }>;
}

export default async function EntrarPage({ searchParams }: EntrarPageProps) {
  const auth = await getCurrentAuthContext();
  if (auth) {
    redirect(auth.profile.role === "super_admin" ? "/admin" : "/painel");
  }

  const [{ dbConfigured, hasSuperAdmin }, params] = await Promise.all([
    hasAnySuperAdmin(),
    searchParams,
  ]);
  const initialError = params.erro ? ERROR_MESSAGES[params.erro] : undefined;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-12">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2.5 text-base font-bold text-[var(--text-primary)]"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]">
          <Flame className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="font-[family-name:var(--font-display)] text-lg">
          Bora Pedir
        </span>
      </Link>

      <Card>
        {!dbConfigured ? (
          <>
            <CardHeader>
              <Badge tone="accent" className="w-fit">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Modo demonstração (sem banco)
              </Badge>
              <CardTitle className="mt-1 text-2xl">
                Explore o Bora Pedir agora
              </CardTitle>
              <CardDescription>
                Sem banco conectado ainda, você pode testar os painéis com um
                clique. Quando vincular o Cloudflare D1 (<code>DB</code>), o
                login real é ativado automaticamente.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <DemoLoginButtons />

              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs">
                <Link
                  href="/brasa-blend"
                  className="font-semibold text-[var(--brand-accent)] hover:underline"
                >
                  Ver cardápio 3D (Brasa Blend)
                </Link>
                <Link
                  href="/"
                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Página inicial
                </Link>
              </div>
            </CardContent>
          </>
        ) : !hasSuperAdmin ? (
          <>
            <CardHeader>
              <Badge tone="accent" className="w-fit">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Primeiro acesso
              </Badge>
              <CardTitle className="mt-1 text-2xl">
                Criar conta Super Admin
              </CardTitle>
              <CardDescription>
                Nenhuma conta administradora existe ainda neste banco D1. Crie
                seu acesso principal abaixo — depois disso esta tela volta para
                o login normal.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <FirstAdminSetupForm />
              <div className="border-t border-[var(--border-subtle)] pt-4 text-center">
                <Link
                  href="/"
                  className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Voltar para a página inicial
                </Link>
              </div>
            </CardContent>
          </>
        ) : (
          <>
            <CardHeader>
              <Badge tone="accent" className="w-fit">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Acesso do Lojista e Admin
              </Badge>
              <CardTitle className="mt-1 text-2xl">
                Entrar na plataforma
              </CardTitle>
              <CardDescription>
                Use o e-mail e senha cadastrados para gerenciar seu cardápio 3D
                ou acessar o painel administrativo.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              <LoginForm nextPath={params.next} initialError={initialError} />

              <div className="border-t border-[var(--border-subtle)] pt-4 text-center">
                <Link
                  href="/"
                  className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Voltar para a página inicial
                </Link>
              </div>
            </CardContent>
          </>
        )}
      </Card>
    </main>
  );
}
