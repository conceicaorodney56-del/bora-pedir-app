# Feature: `menu-publico`

Cardápio digital público acessado em `/[slug]` pelos clientes da hamburgueria.

## Arquivos
- `services/menu-queries.ts`: carrega loja ativa por `slug`, flag `has_3d_viewer` do plano, categorias ativas e itens disponíveis.
- `services/order-actions.ts`: Server Action validada com Zod para registrar pedidos enviados ao WhatsApp (`whatsapp_orders`).
- `hooks/useCart.ts`: carrinho isolado por `slug` em `localStorage` com subtotais em centavos.
- `components/`: cabeçalho temático (`StoreHeader`), vitrine interativa 3D (`Featured3DShowcase`), cards (`MenuItemCard`), modal de detalhe 3D (`ItemDetailModal`), gaveta de checkout WhatsApp (`CartDrawer`) e coordenador (`PublicMenuClient`).
