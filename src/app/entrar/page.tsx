import Link from "next/link";
import { redirect } from "next/navigation";
import { Flame, Lock } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { getCurrentAuthContext } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  "supabase-nao-configurado":
    "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY em .env.local para autenticar.",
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

  const params = await searchParams;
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
        <CardHeader>
          <div className="mb-1">
            <Badge tone="accent">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Acesso do Lojista e Admin
            </Badge>
          </div>
          <CardTitle className="text-2xl">Entrar na plataforma</CardTitle>
          <CardDescription>
            Use o e-mail e senha cadastrados para gerenciar seu cardápio 3D ou
            acessar a operação administrativa.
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
      </Card>
    </main>
  );
}
