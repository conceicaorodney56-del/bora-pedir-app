import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Box,
  Check,
  Database,
  Flame,
  ShieldCheck,
  Store,
} from "lucide-react";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
} from "@/components/ui";
import { formatCentsToBRL } from "@/lib/currency";
import { getActivePlans } from "@/lib/plans";

export const dynamic = "force-dynamic";

const AREAS = [
  {
    icon: Box,
    title: "Cardápio Público 3D",
    description:
      "Cada hamburgueria tem seu endereço exclusivo com cores próprias, lanche giratório em 3D, carrinho e envio direto no WhatsApp.",
  },
  {
    icon: Store,
    title: "Painel do Lojista",
    description:
      "Gerencie itens, fotos, categorias, horários, entrega, QR Code e monte cada lanche camada por camada com prévia 3D ao vivo.",
  },
  {
    icon: ShieldCheck,
    title: "Operação Multitenant na Cloudflare",
    description:
      "Tudo rodando na Cloudflare com banco D1, fotos em R2, isolamento por loja, limites por plano e painel administrativo central.",
  },
];

export default async function HomePage() {
  const plansResult = await getActivePlans();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[rgba(15,13,11,0.88)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-lg font-bold text-[var(--text-primary)]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-[family-name:var(--font-display)] tracking-tight">
              Bora Pedir
            </span>
          </Link>

          <nav aria-label="Navegação principal" className="flex items-center gap-2 sm:gap-4">
            <a
              href="#planos"
              className="hidden text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] sm:inline"
            >
              Planos
            </a>
            <Link
              href="/brasa-blend"
              className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Ver demonstração
            </Link>
            <Link
              href="/entrar"
              className="inline-flex h-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] px-3.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[#2d251f]"
            >
              Entrar
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-24">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Cardápio Digital 3D para Hamburguerias
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] text-[var(--text-primary)] sm:text-6xl">
              Mostre cada camada do seu burger e receba pedidos no WhatsApp.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              O Bora Pedir transforma o cardápio da sua hamburgueria em uma
              experiência interativa 3D, rápida no celular e pronta para operar
              com seu logo, suas cores e seu fluxo de atendimento.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/brasa-blend"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-6 text-sm font-semibold text-[var(--brand-primary-fg)] hover:brightness-110"
              >
                Explorar loja Brasa Blend
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#planos"
                className="inline-flex h-12 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] px-6 text-sm font-semibold text-[var(--text-primary)] hover:bg-[rgba(247,241,232,0.05)]"
              >
                Conhecer planos
              </a>
            </div>
          </div>

          <div className="mt-16 grid gap-4 md:grid-cols-3">
            {AREAS.map((area) => {
              const Icon = area.icon;
              return (
                <Card key={area.title} className="bg-[var(--bg-surface)]">
                  <CardHeader>
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--bg-surface-elevated)] text-[var(--brand-accent)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <CardTitle>{area.title}</CardTitle>
                    <CardDescription>{area.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </section>

        <section
          id="planos"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                  Planos da Plataforma
                </p>
                <h2 className="mt-2 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                  Escolha o ritmo da sua chapa
                </h2>
                <p className="mt-2 max-w-xl text-sm text-[var(--text-secondary)]">
                  Dados carregados diretamente da tabela{" "}
                  <code className="rounded bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-xs text-[var(--text-primary)]">
                    plans
                  </code>{" "}
                  no Cloudflare D1.
                </p>
              </div>

              <Badge
                tone={
                  plansResult.status === "ok"
                    ? "success"
                    : plansResult.status === "unconfigured"
                      ? "warning"
                      : "danger"
                }
              >
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
                {plansResult.status === "ok"
                  ? `${plansResult.plans.length} plano(s) no D1`
                  : plansResult.status === "unconfigured"
                    ? "Aguardando binding D1"
                    : "Erro de conexão"}
              </Badge>
            </div>

            <div className="mt-10">
              {plansResult.status !== "ok" ? (
                <EmptyState
                  icon={<AlertTriangle className="h-6 w-6" aria-hidden="true" />}
                  title={
                    plansResult.status === "unconfigured"
                      ? "Vincule o banco Cloudflare D1"
                      : "Não foi possível carregar os planos"
                  }
                  description={plansResult.message}
                  action={
                    <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-left text-xs text-[var(--text-secondary)]">
                      <p className="font-semibold text-[var(--text-primary)]">
                        Passos rápidos no painel da Cloudflare:
                      </p>
                      <ol className="mt-1.5 list-decimal space-y-1 pl-4">
                        <li>
                          Em <strong>Storage &amp; Databases → D1</strong>, crie um banco (ex.: <code>bora-pedir-db</code>).
                        </li>
                        <li>
                          No seu Worker, abra <strong>Settings → Bindings → Add → D1 Database</strong> com nome de variável <code>DB</code>.
                        </li>
                        <li>
                          (Opcional para fotos) Vincule um bucket R2 com nome de variável <code>UPLOADS</code>.
                        </li>
                      </ol>
                    </div>
                  }
                />
              ) : plansResult.plans.length === 0 ? (
                <EmptyState
                  icon={<Database className="h-6 w-6" aria-hidden="true" />}
                  title="Nenhum plano ativo cadastrado"
                  description="A conexão com o Cloudflare D1 funcionou, mas ainda não há planos ativos."
                />
              ) : (
                <div className="grid gap-5 md:grid-cols-3">
                  {plansResult.plans.map((plan, index) => {
                    const isRecommended = index === 1;
                    return (
                      <Card
                        key={plan.id}
                        className={
                          isRecommended
                            ? "flex flex-col border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] shadow-[var(--shadow-md)]"
                            : "flex flex-col bg-[var(--bg-surface)]"
                        }
                      >
                        <CardHeader>
                          <div className="flex items-center justify-between gap-2">
                            <CardTitle className="text-xl">{plan.name}</CardTitle>
                            {isRecommended ? (
                              <Badge tone="brand">Mais escolhido</Badge>
                            ) : null}
                          </div>
                          <CardDescription>{plan.description}</CardDescription>
                        </CardHeader>

                        <CardContent className="flex-1">
                          <div className="flex items-baseline gap-1">
                            <span className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-[var(--text-primary)]">
                              {formatCentsToBRL(plan.price_cents)}
                            </span>
                            <span className="text-xs text-[var(--text-muted)]">
                              /mês
                            </span>
                          </div>

                          <ul className="mt-6 space-y-2.5 text-sm text-[var(--text-secondary)]">
                            <li className="flex items-center gap-2">
                              <Check
                                className="h-4 w-4 shrink-0 text-[var(--brand-accent)]"
                                aria-hidden="true"
                              />
                              Até{" "}
                              <strong className="text-[var(--text-primary)]">
                                {plan.max_items} itens
                              </strong>{" "}
                              no cardápio
                            </li>
                            <li className="flex items-center gap-2">
                              <Check
                                className="h-4 w-4 shrink-0 text-[var(--brand-accent)]"
                                aria-hidden="true"
                              />
                              {plan.has_3d_viewer
                                ? "Visualizador 3D interativo incluso"
                                : "Cardápio digital tradicional"}
                            </li>
                            <li className="flex items-center gap-2">
                              <Check
                                className="h-4 w-4 shrink-0 text-[var(--brand-accent)]"
                                aria-hidden="true"
                              />
                              Pedidos ilimitados no WhatsApp
                            </li>
                          </ul>
                        </CardContent>

                        <CardFooter>
                          <Link
                            href="/entrar"
                            className="inline-flex h-10 w-full items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] px-4 text-sm font-semibold text-[var(--brand-primary-fg)] hover:brightness-110"
                          >
                            Acessar painel
                          </Link>
                        </CardFooter>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-[var(--text-muted)] sm:flex-row sm:px-6">
          <p>Bora Pedir — Plataforma multitenant de cardápio 3D.</p>
          <div className="flex items-center gap-4">
            <Link href="/brasa-blend" className="hover:text-[var(--text-primary)]">
              Cardápio Brasa Blend
            </Link>
            <Link href="/painel" className="hover:text-[var(--text-primary)]">
              Painel do Lojista
            </Link>
            <Link href="/admin" className="hover:text-[var(--text-primary)]">
              Painel Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
