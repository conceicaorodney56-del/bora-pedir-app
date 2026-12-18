# SPEC — Bora Pedir

## 1. Visão Geral
**Bora Pedir** é uma plataforma SaaS multitenant de cardápio digital interativo em 3D para hamburguerias artesanais. Todas as três áreas operam sobre o mesmo banco PostgreSQL no Supabase, com isolamento multitenant garantido por Row Level Security (RLS):

1. **Cardápio Público (`/[slug]`)**: vitrine mobile-first personalizada com as cores e logo da hamburgueria, visualizador 3D interativo dos lanches (Three.js), carrinho persistente e envio formatado do pedido para o WhatsApp da loja.
2. **Painel do Lojista (`/painel`)**: gestão completa da hamburgueria pelo `owner` — itens (respeitando `plans.max_items`), fotos, categorias, montador de lanches com 3D ao vivo, dados da loja, horários, entrega e geração de link/QR Code.
3. **Painel Admin (`/admin`)**: operação exclusiva de `super_admin` — gestão de lojas (listar, criar com provisionamento de usuário dono no servidor, filtrar, trocar plano e status), gestão de planos e métricas consolidadas.

---

## 2. Requisitos Funcionais por Área

### 2.1 Página Inicial (`/`)
- Apresentação objetiva do Bora Pedir e dos planos disponíveis.
- Leitura em tempo real da tabela `plans` do Supabase (ativos, ordenados por `sort_order`), exibindo preço formatado em `R$` e limite de itens (`max_items`).
- Acesso rápido para `/brasa-blend` (loja demonstração) e `/entrar`.

### 2.2 Cardápio Público (`/[slug]`)
- Carregamento dinâmico da loja pelo `slug` (apenas lojas com `status IN ('active', 'trial')`).
- Aplicação automática das cores da loja (`primary_color`, `accent_color`), logo, slogan, horário de funcionamento, endereço e configuração de entrega/retirada.
- Navegação por categorias com tabs horizontais mobile-first e destaque para itens em evidência (`is_featured`).
- Visualizador 3D (`BurgerViewer3D`) para lanches com `has_3d = true` e `layers_3d` preenchido:
  - Camadas procedurais em Three.js que caem sequencialmente com física suave.
  - Arrastar (mouse e toque) para girar o hambúrguer.
  - Giro automático suave com botão para pausar/retomar e botão para remontar camadas.
  - Respeito automático a `prefers-reduced-motion`.
  - Error Boundary e fallback 2D: o cardápio e o carrinho funcionam integralmente mesmo sem WebGL.
- Carrinho por loja (`localStorage` isolado por `slug`) com quantidade, observações por item, escolha de entrega ou retirada, taxa de entrega, validação de pedido mínimo e abertura do WhatsApp com mensagem estruturada.

### 2.3 Painel do Lojista (`/painel`)
- Autenticação via Supabase Auth (`/entrar`) restrita a usuários com papel `owner` (ou `super_admin`).
- **Itens**: criar, editar, ocultar/exibir (`is_available`), destacar (`is_featured`), excluir e enviar foto para o bucket `menu-assets`.
- **Limite de plano**: bloqueio na interface, na Server Action e em trigger no PostgreSQL ao atingir `plans.max_items`.
- **Categorias**: criar, editar, ordenar, ativar/desativar e excluir.
- **Montador 3D**: seleção de um item ou criação rápida escolhendo e reordenando camadas do catálogo oficial com prévia Three.js ao vivo.
- **Minha Loja**: nome, slogan, WhatsApp, logo, cor principal, cor de destaque, endereço, horários por dia da semana, entrega/retirada, taxa de entrega e pedido mínimo.
- **Compartilhar**: cópia rápida do link `/[slug]` e geração/download de QR Code em PNG e SVG.

### 2.4 Painel Admin (`/admin`)
- Acesso estrito a `role = 'super_admin'`.
- **Números simples**: total de lojas, lojas ativas/trial/suspensas, total de itens cadastrados, pedidos WhatsApp registrados e distribuição por plano.
- **Lojas**: listagem, busca por nome/slug, filtros por plano e status, criação de nova loja + criação do usuário dono via `supabaseAdmin.auth.admin.createUser()` (em módulo `server-only`), alteração de plano e alteração de status.
- **Planos**: listagem e edição de nome, descrição, preço (em centavos), `max_items`, `has_3d_viewer` e `is_active`.

---

## 3. Requisitos Não Funcionais e Padrões
- **Moeda**: todos os valores monetários armazenados em centavos (`integer >= 0`) no banco e formatados como `R$ 0,00` apenas na apresentação.
- **Idioma e Acessibilidade**: interface 100% em português do Brasil, mobile-first, foco visível (`:focus-visible`), contraste AA+, rótulos associados a todos os campos e suporte a `prefers-reduced-motion`.
- **Validação**: Zod em todos os formulários e Server Actions com mensagens claras em português.
- **Segurança**: nenhum segredo no código-fonte; `SUPABASE_SERVICE_ROLE_KEY` isolada em `src/lib/supabase/admin.ts` com `import 'server-only'`; RLS ativo em todas as tabelas e no Storage.
- **Organização**: rotas finas em `src/app/`, lógica modular em `src/features/`, arquivos concisos (~250 linhas).
