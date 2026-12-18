-- ============================================================================
-- Bora Pedir — Seed Inicial (0001_brasa_blend.sql)
-- Planos padrão + Hamburgueria de teste "brasa-blend" com itens 3D
-- ============================================================================

-- 1. Planos da plataforma
insert into public.plans (slug, name, description, price_cents, max_items, has_3d_viewer, is_active, sort_order)
values
  (
    'brasa-start',
    'Brasa Start',
    'Ideal para hamburguerias começando no cardápio digital com pedidos direto no WhatsApp.',
    7900,
    15,
    true,
    true,
    1
  ),
  (
    'brasa-pro',
    'Brasa Pro',
    'Para operações em crescimento com cardápio amplo, montador 3D completo e personalização total.',
    14900,
    50,
    true,
    true,
    2
  ),
  (
    'brasa-master',
    'Brasa Master',
    'Sem limites práticos de itens, suporte prioritário e toda a vitrine 3D para grandes cardápios.',
    24900,
    250,
    true,
    true,
    3
  )
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price_cents = excluded.price_cents,
  max_items = excluded.max_items,
  has_3d_viewer = excluded.has_3d_viewer,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

-- 2. Loja de teste: brasa-blend
insert into public.tenants (
  slug,
  name,
  tagline,
  whatsapp,
  primary_color,
  accent_color,
  opening_hours,
  delivery_enabled,
  pickup_enabled,
  delivery_fee_cents,
  min_order_cents,
  estimated_time_min,
  address,
  plan_id,
  status
)
select
  'brasa-blend',
  'Brasa Blend Burger',
  'Defumados na parrilla, pão brioche selado na manteiga e blends moídos todo dia.',
  '5511999999999',
  '#E85D2A',
  '#F5A623',
  '{
    "seg": "Fechado",
    "ter": "18:00 - 23:00",
    "qua": "18:00 - 23:00",
    "qui": "18:00 - 23:30",
    "sex": "18:00 - 00:00",
    "sab": "17:00 - 00:00",
    "dom": "17:00 - 23:00"
  }'::jsonb,
  true,
  true,
  800,
  2500,
  35,
  'Rua da Parrilla, 420 — Pinheiros, São Paulo/SP',
  p.id,
  'active'
from public.plans p
where p.slug = 'brasa-pro'
on conflict (slug) do nothing;

-- 3. Categorias e itens iniciais da brasa-blend (idempotente se ainda não existirem)
do $$
declare
  v_tenant_id uuid;
  v_cat_artesanais uuid;
  v_cat_smash uuid;
  v_cat_acompanhamentos uuid;
  v_cat_bebidas uuid;
begin
  select id into v_tenant_id from public.tenants where slug = 'brasa-blend';
  if v_tenant_id is null then
    return;
  end if;

  if exists (select 1 from public.categories where tenant_id = v_tenant_id) then
    return;
  end if;

  insert into public.categories (tenant_id, name, description, sort_order)
  values (v_tenant_id, 'Artesanais na Brasa', 'Blends de 180g assados no carvão com crosta caramelizada.', 1)
  returning id into v_cat_artesanais;

  insert into public.categories (tenant_id, name, description, sort_order)
  values (v_tenant_id, 'Smash Burgers', 'Discos prensados na chapa bem quente com borda crocante.', 2)
  returning id into v_cat_smash;

  insert into public.categories (tenant_id, name, description, sort_order)
  values (v_tenant_id, 'Acompanhamentos', 'Porções crocantes para dividir ou acompanhar o seu burger.', 3)
  returning id into v_cat_acompanhamentos;

  insert into public.categories (tenant_id, name, description, sort_order)
  values (v_tenant_id, 'Bebidas', 'Refrigerantes artesanais, chás gelados e milkshakes.', 4)
  returning id into v_cat_bebidas;

  insert into public.menu_items (
    tenant_id, category_id, name, description, price_cents, is_available, is_featured, has_3d, layers_3d, sort_order
  ) values
  (
    v_tenant_id,
    v_cat_artesanais,
    'Brasa Clássico 180g',
    'Blend bovino 180g na parrilla, cheddar inglês derretido, bacon defumado, alface americana, tomate caqui, cebola roxa e molho da casa no brioche.',
    3890,
    true,
    true,
    true,
    '["pao_brioche_base","molho_casa","alface","tomate","carne_180g","cheddar","bacon","cebola_roxa","pao_brioche_topo"]'::jsonb,
    1
  ),
  (
    v_tenant_id,
    v_cat_artesanais,
    'Australiano Smoke',
    'Pão australiano macio, blend 180g defumado, queijo prato, cebola caramelizada no melaço, picles artesanal e barbecue defumado.',
    4290,
    true,
    true,
    true,
    '["pao_australiano_base","barbecue","carne_180g","queijo_prato","cebola_caramelizada","picles","bacon","pao_australiano_topo"]'::jsonb,
    2
  ),
  (
    v_tenant_id,
    v_cat_artesanais,
    'Duplo Brasa Supremo',
    'Dois blends de 180g, duplo cheddar cremoso, bacon crocante, onion rings e molho da casa no brioche tostado.',
    5290,
    true,
    false,
    true,
    '["pao_brioche_base","molho_casa","carne_180g","cheddar","carne_180g","cheddar","bacon","onion_rings","pao_brioche_topo"]'::jsonb,
    3
  ),
  (
    v_tenant_id,
    v_cat_smash,
    'Smash Duplo Cheddar',
    'Dois discos smash de 90g prensados com crosta, duplo cheddar, picles e molho especial no brioche.',
    3290,
    true,
    true,
    true,
    '["pao_brioche_base","molho_casa","smash","cheddar","smash","cheddar","picles","pao_brioche_topo"]'::jsonb,
    1
  ),
  (
    v_tenant_id,
    v_cat_acompanhamentos,
    'Batata Rústica com Páprica',
    'Porção individual (250g) de batatas rústicas com casca, páprica defumada, alecrim e maionese da casa.',
    1990,
    true,
    false,
    false,
    '[]'::jsonb,
    1
  ),
  (
    v_tenant_id,
    v_cat_bebidas,
    'Soda Italiana de Limão Siciliano',
    'Refrescante, preparada na hora com xarope artesanal de limão siciliano e hortelã (400ml).',
    1290,
    true,
    false,
    false,
    '[]'::jsonb,
    1
  );
end $$;

-- ============================================================================
-- COMO PROMOVER SEU PRIMEIRO SUPER_ADMIN (execute após criar o usuário no Auth)
-- ============================================================================
-- insert into public.profiles (id, email, full_name, role, tenant_id)
-- select id, email, 'Administrador Bora Pedir', 'super_admin', null
-- from auth.users
-- where email = 'seu-email@dominio.com'
-- on conflict (id) do update set role = 'super_admin', tenant_id = null;
