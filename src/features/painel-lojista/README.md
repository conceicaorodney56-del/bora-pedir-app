# Feature: `painel-lojista`

Área autenticada da hamburgueria em `/painel/*` para usuários com papel `owner`.

## Módulos
- `services/owner-queries.ts`: leitura de estatísticas, categorias e itens isolados ao `tenant_id` autenticado.
- `services/items-actions.ts`: CRUD de itens, visibilidade (ocultar/exibir), salvamento das camadas 3D e validação do limite `plans.max_items`.
- `services/categories-actions.ts`: CRUD e ordenação de categorias.
- `services/store-actions.ts`: atualização de nome, slogan, WhatsApp, logo, cores, horários e regras de entrega/retirada.
- `hooks/useImageUpload.ts`: envio de fotos e logo para o Cloudflare R2 (binding `UPLOADS`) via `/api/upload`, servidos em `/api/uploads/{tenant_id}/{pasta}/*`.
- `components/`: shell responsivo (`PainelShell`), gestão de itens (`ItemsManager`), categorias (`CategoriesManager`), estúdio 3D ao vivo (`BurgerBuilderStudio`), configurações (`StoreSettingsForm`) e compartilhamento (`ShareQrCard`).
