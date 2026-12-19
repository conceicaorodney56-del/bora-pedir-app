# Feature: `painel-admin`

Operação central da plataforma em `/admin/*`, exclusiva para usuários com `role = 'super_admin'`.

## Módulos
- `services/admin-queries.ts`: números simples da plataforma, listagem consolidada de lojas e planos.
- `services/tenants-actions.ts`: criação atômica de nova loja + usuário dono (hash PBKDF2-SHA256) diretamente no Cloudflare D1 e alteração de plano/status.
- `services/plans-actions.ts`: criação e edição de planos (`price_cents`, `max_items`, `has_3d_viewer`, `is_active`).
- `components/`: shell administrativo (`AdminShell`), métricas (`MetricsGrid`), gestão de lojas (`TenantsManager`, `CreateTenantModal`) e gestão de planos (`PlansManager`).
