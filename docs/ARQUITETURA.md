# ARQUITETURA — Bora Pedir (100% Cloudflare)

## 1. Visão em Camadas

O **Bora Pedir** roda inteiramente na **Cloudflare**, sem serviços externos de banco ou autenticação:

```text
Navegador (Client Components)
  ├── Cardápio Público (/[slug])      -> menu-publico + visualizador-3d
  ├── Painel do Lojista (/painel/*)   -> painel-lojista + visualizador-3d
  └── Painel Admin (/admin/*)         -> painel-admin
                │
                ▼
Cloudflare Workers + Next.js App Router (@opennextjs/cloudflare)
  ├── src/middleware.ts               -> Proteção inicial por cookie HttpOnly bp_session
  ├── src/lib/auth/crypto.ts          -> Hash PBKDF2-SHA256 + SHA-256 via Web Crypto API
  ├── src/lib/auth/guards.ts          -> requireAuth(), requireOwner(), requireSuperAdmin()
  ├── src/lib/db/bootstrap.ts         -> Auto-criação idempotente de tabelas + seed brasa-blend
  ├── src/app/api/upload/route.ts     -> Upload autenticado (owner) para R2 ({tenant_id}/*)
  └── src/app/api/uploads/[...key]/   -> Entrega otimizada com cache imutável direto do R2
                │
                ▼
Cloudflare Storage
  ├── Cloudflare D1 (binding DB)      -> plans, tenants, users, sessions, categories, menu_items, whatsapp_orders
  └── Cloudflare R2 (binding UPLOADS) -> Fotos de itens e logos das lojas
```

## 2. Segurança e Isolamento Multitenant
- **Senhas**: PBKDF2-SHA256 com 100.000 iterações, salt aleatório de 16 bytes e comparação em tempo constante (`src/lib/auth/crypto.ts`).
- **Sessões**: token aleatório de 32 bytes em cookie `HttpOnly`, `SameSite=Lax`, `Secure` (produção); apenas o hash SHA-256 é armazenado na tabela `sessions`.
- **Primeiro acesso (`super_admin`)**: `/entrar` exibe a criação do primeiro `super_admin` somente quando `COUNT(*) = 0` para `role = 'super_admin'` no banco D1; após a criação, a ação recusa qualquer nova chamada.
- **Isolamento multitenant**: todas as consultas e mutações do lojista passam por `requireOwner()`, usam queries SQL parametrizadas com `tenant_id = tenant.id` e validam entradas com **Zod**.
- **Limite `plans.max_items`**: garantido na UI, na Server Action (`createMenuItemAction`) e em trigger SQLite `BEFORE INSERT` (`trg_menu_items_max_limit`) no D1.
