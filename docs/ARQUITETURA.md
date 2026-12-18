# ARQUITETURA — Bora Pedir

## 1. Visão em Camadas

O **Bora Pedir** adota arquitetura orientada a features sobre **Next.js App Router** e **Supabase**, mantendo rotas finas em `src/app/` e isolando domínio, serviços, validações e UI em `src/features/`.

```text
Navegador (Client Components)
  ├── Cardápio Público (/[slug])      -> menu-publico + visualizador-3d
  ├── Painel do Lojista (/painel/*)   -> painel-lojista + visualizador-3d
  └── Painel Admin (/admin/*)         -> painel-admin
                │
                ▼
Next.js Server Layer (Middleware + Server Components + Server Actions)
  ├── src/middleware.ts               -> Refresh de sessão + bloqueio anônimo em /painel e /admin
  ├── src/lib/auth/guards.ts          -> requireAuth(), requireOwner(), requireSuperAdmin() (via auth.getUser())
  ├── src/lib/supabase/server.ts      -> Cliente SSR (@supabase/ssr + cookies HTTP-only, sujeito a RLS)
  └── src/lib/supabase/admin.ts       -> Cliente service_role (import "server-only"), exclusivo do Admin
                │
                ▼
Supabase (PostgreSQL + Auth + Storage)
  ├── Tabelas com RLS: plans, tenants, profiles, categories, menu_items, whatsapp_orders
  ├── Funções auxiliares: get_my_role(), get_my_tenant_id()
  ├── Triggers: enforce_tenant_max_items(), prevent_owner_sensitive_tenant_update()
  └── Bucket: menu-assets (leitura pública, escrita restrita a {tenant_id}/*)
```

---

## 2. Isolamento Multitenant e Segurança (Defense in Depth)

1. **Middleware (`src/middleware.ts`)**: atualiza cookies de sessão e impede acesso sem sessão a `/painel/*` e `/admin/*`.
2. **Guards de servidor (`src/lib/auth/guards.ts`)**:
   - Validam o usuário sempre com `supabase.auth.getUser()` (nunca `getSession()` no servidor).
   - Consultam `public.profiles` para confirmar `role` (`owner` vs. `super_admin`) e `tenant_id`.
   - São invocados nos layouts (`/painel/layout.tsx`, `/admin/layout.tsx`), nas páginas e no início de **toda** Server Action.
3. **Validação de entrada (`Zod`)**: toda Server Action e formulário valida payload com schemas Zod dedicados e retorna erros claros em português.
4. **Isolamento de chave `service_role`**:
   - `SUPABASE_SERVICE_ROLE_KEY` existe apenas em `src/lib/supabase/admin.ts` com `import "server-only"`.
   - O único ponto de chamada é `createTenantWithOwnerAction` em `src/features/painel-admin/services/tenants-actions.ts`, sempre **após** `await requireSuperAdmin()`.
   - Caso a criação da loja ou do perfil falhe após criar o usuário no Auth, a ação executa rollback automático (`deleteUser` / `delete`).
5. **RLS e Triggers no Banco (`supabase/migrations/0001_schema.sql`)**:
   - Lojistas (`owner`) só enxergam e alteram registros onde `tenant_id = get_my_tenant_id()`.
   - Trigger `prevent_owner_sensitive_tenant_update` impede que o `owner` altere `plan_id`, `status` ou `slug` da própria loja.
   - Trigger `enforce_tenant_max_items` reforça o limite `plans.max_items` diretamente no PostgreSQL.

---

## 3. Fluxo de Moeda e Visualizador 3D

- **Moeda**: todos os valores (`price_cents`, `delivery_fee_cents`, `min_order_cents`, `total_cents`) são persistidos como inteiros em centavos e convertidos para `R$` somente na interface via `src/lib/currency.ts`.
- **Motor 3D (`src/features/visualizador-3d/`)**:
  - Usa Three.js diretamente para manter bundle enxuto e controle explícito de `dispose()` de geometrias, materiais e texturas.
  - No cardápio público, o destaque 3D pausa automaticamente quando o modal de detalhes abre, evitando múltiplas instâncias WebGL ativas em celulares.
  - Respeita `prefers-reduced-motion` e envolve o canvas em `ViewerErrorBoundary` + `BurgerFallback2D`.
