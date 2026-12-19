# Bora Pedir

Plataforma multitenant de **cardápio digital 3D** para hamburguerias artesanais, **100% na Cloudflare** com **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Three.js**, **Cloudflare Workers (OpenNext)**, **Cloudflare D1** e **Cloudflare R2**.

## Áreas e Rotas
- **`/`** — Apresentação da plataforma e planos carregados ao vivo da tabela `plans` no Cloudflare D1.
- **`/[slug]`** — Cardápio público temático da hamburgueria (ex.: `/brasa-blend`), com visualizador 3D interativo, carrinho e envio por WhatsApp.
- **`/entrar`** — Login unificado (`owner` → `/painel`, `super_admin` → `/admin`). No primeiro acesso com o banco vazio, exibe o formulário seguro para criar a primeira conta `super_admin`.
- **`/painel`** — Painel do lojista (`/painel`, `/painel/itens`, `/painel/categorias`, `/painel/montador`, `/painel/loja`, `/painel/compartilhar`).
- **`/admin`** — Painel administrativo (`/admin`, `/admin/lojas`, `/admin/planos`).

## Deploy 100% na Cloudflare (via GitHub, sem token)

1. No painel da Cloudflare (**Workers & Pages → Create → Import a repository**), conecte sua conta GitHub e selecione **`bora-pedir-app`** (branch `main`).
2. Configure:
   - **Build command:** `npm run build:cf`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
3. Crie um banco **D1** em **Storage & Databases → D1** (ex.: `bora-pedir-db`).
4. No Worker `bora-pedir-app`, vá em **Settings → Bindings → Add**:
   - **D1 Database** → Variable name: **`DB`** → selecione `bora-pedir-db`
   - **R2 Bucket** *(opcional, para fotos e logos)* → Variable name: **`UPLOADS`** → selecione seu bucket R2
5. Em **Settings → Variables and Secrets**, adicione:
   - `NEXT_PUBLIC_APP_URL` = URL do seu Worker (ex.: `https://bora-pedir-app.seu-subdominio.workers.dev`)
6. Abra a URL do site:
   - As tabelas e os dados iniciais (`plans` + loja `brasa-blend`) são criados **automaticamente** no primeiro acesso ao D1 (os arquivos SQL também estão em `cloudflare/migrations/` e `cloudflare/seed/`).
   - Acesse `/entrar` para criar sua primeira conta **Super Admin** com segurança.

## Scripts locais
- `npm run dev` — servidor de desenvolvimento (OpenNext emula D1/R2 localmente)
- `npm run typecheck` — verificação estrita de tipos (`tsc --noEmit`)
- `npm run lint` — verificação ESLint
- `npm run build:cf` — gera o bundle `.open-next/worker.js` para Cloudflare Workers
- `npm run deploy` — build + deploy via Wrangler

## Documentação
- [Especificação (`docs/SPEC.md`)](./docs/SPEC.md)
- [Arquitetura e Segurança (`docs/ARQUITETURA.md`)](./docs/ARQUITETURA.md)
- [Decisões Técnicas (`docs/DECISOES.md`)](./docs/DECISOES.md)
- [Protótipo 3D Standalone (`docs/cardapio-hamburgueria-3d.html`)](./docs/cardapio-hamburgueria-3d.html)
