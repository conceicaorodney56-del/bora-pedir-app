# Bora Pedir

Plataforma multitenant de **cardápio digital 3D** para hamburguerias artesanais, construída com **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Supabase** e **Three.js**.

## Áreas e Rotas
- **`/`** — Apresentação da plataforma e planos carregados ao vivo da tabela `plans`.
- **`/[slug]`** — Cardápio público temático da hamburgueria (ex.: `/brasa-blend`), com visualizador 3D interativo, carrinho e envio por WhatsApp.
- **`/entrar`** — Login unificado (`owner` → `/painel`, `super_admin` → `/admin`).
- **`/painel`** — Painel do lojista (`/painel`, `/painel/itens`, `/painel/categorias`, `/painel/montador`, `/painel/loja`, `/painel/compartilhar`).
- **`/admin`** — Painel administrativo (`/admin`, `/admin/lojas`, `/admin/planos`).

## Documentação
- [Especificação (`docs/SPEC.md`)](./docs/SPEC.md)
- [Arquitetura e Segurança (`docs/ARQUITETURA.md`)](./docs/ARQUITETURA.md)
- [Decisões Técnicas (`docs/DECISOES.md`)](./docs/DECISOES.md)
- [Protótipo 3D Standalone (`docs/cardapio-hamburgueria-3d.html`)](./docs/cardapio-hamburgueria-3d.html)
- READMEs por feature:
  - [`src/features/visualizador-3d/README.md`](./src/features/visualizador-3d/README.md)
  - [`src/features/menu-publico/README.md`](./src/features/menu-publico/README.md)
  - [`src/features/painel-lojista/README.md`](./src/features/painel-lojista/README.md)
  - [`src/features/painel-admin/README.md`](./src/features/painel-admin/README.md)

## Como rodar localmente

1. **Instale as dependências**:
   ```bash
   npm install
   ```

2. **Configure o banco no Supabase**:
   - No **SQL Editor** do Supabase, execute `supabase/migrations/0001_schema.sql`.
   - Em seguida, execute `supabase/seed/0001_brasa_blend.sql` para criar os planos e a loja de teste `brasa-blend`.
   - Para promover seu usuário a `super_admin`, use o comando SQL comentado no fim de `supabase/seed/0001_brasa_blend.sql`.

3. **Configure as variáveis de ambiente**:
   ```bash
   cp .env.example .env.local
   ```
   Preencha `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL` e `SUPABASE_SERVICE_ROLE_KEY`.

4. **Inicie o servidor**:
   ```bash
   npm run dev
   ```

## Scripts
- `npm run dev` — servidor de desenvolvimento
- `npm run typecheck` — verificação estrita de tipos (`tsc --noEmit`)
- `npm run lint` — verificação ESLint
- `npm run build` — build de produção

## Segurança
- `.env.local` nunca entra no Git (bloqueado em `.gitignore`).
- `SUPABASE_SERVICE_ROLE_KEY` existe exclusivamente em `src/lib/supabase/admin.ts` com `import "server-only"`.
- Row Level Security (RLS) ativo em todas as tabelas e no bucket `menu-assets`.
