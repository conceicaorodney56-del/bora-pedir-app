# DECISÕES TÉCNICAS (ADR) — Bora Pedir

## ADR-001: Three.js puro em vez de React Three Fiber
- **Contexto**: O visualizador 3D roda em smartphones no cardápio público e precisa de inicialização rápida, controle rigoroso de memória WebGL e fallback seguro caso WebGL falhe.
- **Decisão**: Encapsular Three.js em `BurgerSceneController` (`src/features/visualizador-3d/engine/`) integrado por um hook React enxuto (`useBurgerScene.ts`).
- **Consequência**: Menos dependências, controle direto de `dispose()`, fácil portabilidade do protótipo HTML e fallback limpo sem quebrar a árvore React.

## ADR-002: Preços armazenados em centavos (`integer`)
- **Contexto**: Cálculos em ponto flutuante (`float`) geram erros de arredondamento em subtotais e taxas de entrega.
- **Decisão**: Todas as colunas de preço no PostgreSQL são `integer` em centavos (`price_cents`, `delivery_fee_cents`, `min_order_cents`, `total_cents`) e formatadas via `Intl.NumberFormat('pt-BR')` apenas na UI.
- **Consequência**: Precisão exata em cálculos de carrinho, pedido mínimo e mensagens do WhatsApp.

## ADR-003: Três clientes Supabase separados + `server-only`
- **Contexto**: A plataforma combina leitura pública anônima, sessões autenticadas com RLS e criação administrativa de usuários dono via `service_role`.
- **Decisão**: Separar `browser.ts` (`anon`), `server.ts` (`@supabase/ssr` com cookies) e `admin.ts` (`service_role` com `import "server-only"`).
- **Consequência**: O bundler do Next.js falha em tempo de build caso qualquer código cliente tente importar `admin.ts`, prevenindo vazamento acidental de segredo.

## ADR-004: Limite `plans.max_items` em camada dupla
- **Contexto**: Cada plano limita a quantidade de itens no cardápio da hamburgueria.
- **Decisão**: Validar `plans.max_items` na UI (`ItemsManager`), na Server Action (`createMenuItemAction`) e em trigger `BEFORE INSERT` no PostgreSQL (`enforce_tenant_max_items`).
- **Consequência**: Experiência amigável com mensagem clara em português na tela e garantia inviolável no banco mesmo sob concorrência.

## ADR-005: Login unificado em `/entrar`
- **Contexto**: A plataforma tem dois papéis autenticados (`owner` e `super_admin`).
- **Decisão**: Centralizar o login em `/entrar` e redirecionar automaticamente com base em `profiles.role` (`owner` → `/painel`, `super_admin` → `/admin`).
- **Consequência**: Menos duplicação de fluxo de autenticação e experiência mais direta para todos os operadores.

## ADR-006: Registro leve de pedidos WhatsApp (`whatsapp_orders`)
- **Contexto**: O painel admin e o painel do lojista exibem números simples de operação sem exigir um checkout transacional completo.
- **Decisão**: Criar a tabela `whatsapp_orders` com inserção pública apenas para lojas ativas e leitura restrita ao dono da loja e `super_admin`, gravada de forma assíncrona (*best-effort*) no envio para o WhatsApp.
- **Consequência**: Métricas reais de conversão sem nunca bloquear o cliente de concluir o pedido no WhatsApp.
