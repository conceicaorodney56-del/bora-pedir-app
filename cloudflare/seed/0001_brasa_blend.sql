-- ============================================================================
-- Bora Pedir — Seed Cloudflare D1 (0001_brasa_blend.sql)
-- Planos padrão + Hamburgueria de teste "brasa-blend" com itens 3D
-- ============================================================================

INSERT OR IGNORE INTO plans (id, slug, name, description, price_cents, max_items, has_3d_viewer, is_active, sort_order)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'brasa-start',
    'Brasa Start',
    'Ideal para hamburguerias começando no cardápio digital com pedidos direto no WhatsApp.',
    7900,
    15,
    1,
    1,
    1
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'brasa-pro',
    'Brasa Pro',
    'Para operações em crescimento com cardápio amplo, montador 3D completo e personalização total.',
    14900,
    50,
    1,
    1,
    2
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'brasa-master',
    'Brasa Master',
    'Sem limites práticos de itens, suporte prioritário e toda a vitrine 3D para grandes cardápios.',
    24900,
    250,
    1,
    1,
    3
  );

INSERT OR IGNORE INTO tenants (
  id, slug, name, tagline, whatsapp, primary_color, accent_color,
  opening_hours, delivery_enabled, pickup_enabled, delivery_fee_cents,
  min_order_cents, estimated_time_min, address, plan_id, status
) VALUES (
  '22222222-2222-4222-8222-222222222201',
  'brasa-blend',
  'Brasa Blend Burger',
  'Defumados na parrilla, pão brioche selado na manteiga e blends moídos todo dia.',
  '5511999999999',
  '#E85D2A',
  '#F5A623',
  '{"seg":"Fechado","ter":"18:00 - 23:00","qua":"18:00 - 23:00","qui":"18:00 - 23:30","sex":"18:00 - 00:00","sab":"17:00 - 00:00","dom":"17:00 - 23:00"}',
  1,
  1,
  800,
  2500,
  35,
  'Rua da Parrilla, 420 — Pinheiros, São Paulo/SP',
  '11111111-1111-4111-8111-111111111102',
  'active'
);

INSERT OR IGNORE INTO categories (id, tenant_id, name, description, sort_order, is_active) VALUES
  ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222201', 'Artesanais na Brasa', 'Blends de 180g assados no carvão com crosta caramelizada.', 1, 1),
  ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222201', 'Smash Burgers', 'Discos prensados na chapa bem quente com borda crocante.', 2, 1),
  ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222201', 'Acompanhamentos', 'Porções crocantes para dividir ou acompanhar o seu burger.', 3, 1),
  ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222201', 'Bebidas', 'Refrigerantes artesanais, chás gelados e milkshakes.', 4, 1);

INSERT OR IGNORE INTO menu_items (
  id, tenant_id, category_id, name, description, price_cents,
  is_available, is_featured, has_3d, layers_3d, sort_order
) VALUES
  (
    '44444444-4444-4444-8444-444444444401',
    '22222222-2222-4222-8222-222222222201',
    '33333333-3333-4333-8333-333333333301',
    'Brasa Clássico 180g',
    'Blend bovino 180g na parrilla, cheddar inglês derretido, bacon defumado, alface americana, tomate caqui, cebola roxa e molho da casa no brioche.',
    3890, 1, 1, 1,
    '["pao_brioche_base","molho_casa","alface","tomate","carne_180g","cheddar","bacon","cebola_roxa","pao_brioche_topo"]',
    1
  ),
  (
    '44444444-4444-4444-8444-444444444402',
    '22222222-2222-4222-8222-222222222201',
    '33333333-3333-4333-8333-333333333301',
    'Australiano Smoke',
    'Pão australiano macio, blend 180g defumado, queijo prato, cebola caramelizada no melaço, picles artesanal e barbecue defumado.',
    4290, 1, 1, 1,
    '["pao_australiano_base","barbecue","carne_180g","queijo_prato","cebola_caramelizada","picles","bacon","pao_australiano_topo"]',
    2
  ),
  (
    '44444444-4444-4444-8444-444444444403',
    '22222222-2222-4222-8222-222222222201',
    '33333333-3333-4333-8333-333333333301',
    'Duplo Brasa Supremo',
    'Dois blends de 180g, duplo cheddar cremoso, bacon crocante, onion rings e molho da casa no brioche tostado.',
    5290, 1, 0, 1,
    '["pao_brioche_base","molho_casa","carne_180g","cheddar","carne_180g","cheddar","bacon","onion_rings","pao_brioche_topo"]',
    3
  ),
  (
    '44444444-4444-4444-8444-444444444404',
    '22222222-2222-4222-8222-222222222201',
    '33333333-3333-4333-8333-333333333302',
    'Smash Duplo Cheddar',
    'Dois discos smash de 90g prensados com crosta, duplo cheddar, picles e molho especial no brioche.',
    3290, 1, 1, 1,
    '["pao_brioche_base","molho_casa","smash","cheddar","smash","cheddar","picles","pao_brioche_topo"]',
    1
  ),
  (
    '44444444-4444-4444-8444-444444444405',
    '22222222-2222-4222-8222-222222222201',
    '33333333-3333-4333-8333-333333333303',
    'Batata Rústica com Páprica',
    'Porção individual (250g) de batatas rústicas com casca, páprica defumada, alecrim e maionese da casa.',
    1990, 1, 0, 0,
    '[]',
    1
  ),
  (
    '44444444-4444-4444-8444-444444444406',
    '22222222-2222-4222-8222-222222222201',
    '33333333-3333-4333-8333-333333333304',
    'Soda Italiana de Limão Siciliano',
    'Refrescante, preparada na hora com xarope artesanal de limão siciliano e hortelã (400ml).',
    1290, 1, 0, 0,
    '[]',
    1
  );
