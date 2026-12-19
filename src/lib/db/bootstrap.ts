import "server-only";

import type { D1Database } from "@cloudflare/workers-types";

let initPromise: Promise<void> | null = null;

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS plans (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    price_cents INTEGER NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
    max_items INTEGER NOT NULL DEFAULT 15 CHECK (max_items > 0),
    has_3d_viewer INTEGER NOT NULL DEFAULT 1 CHECK (has_3d_viewer IN (0, 1)),
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS tenants (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    tagline TEXT NOT NULL DEFAULT '',
    whatsapp TEXT NOT NULL DEFAULT '',
    logo_url TEXT,
    primary_color TEXT NOT NULL DEFAULT '#E85D2A',
    accent_color TEXT NOT NULL DEFAULT '#F5A623',
    opening_hours TEXT NOT NULL DEFAULT '{}',
    delivery_enabled INTEGER NOT NULL DEFAULT 1 CHECK (delivery_enabled IN (0, 1)),
    pickup_enabled INTEGER NOT NULL DEFAULT 1 CHECK (pickup_enabled IN (0, 1)),
    delivery_fee_cents INTEGER NOT NULL DEFAULT 0 CHECK (delivery_fee_cents >= 0),
    min_order_cents INTEGER NOT NULL DEFAULT 0 CHECK (min_order_cents >= 0),
    estimated_time_min INTEGER NOT NULL DEFAULT 35 CHECK (estimated_time_min > 0),
    address TEXT NOT NULL DEFAULT '',
    plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE RESTRICT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'trial', 'suspended', 'inactive')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'super_admin')),
    tenant_id TEXT REFERENCES tenants(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    token_hash TEXT NOT NULL UNIQUE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS menu_items (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
    image_url TEXT,
    is_available INTEGER NOT NULL DEFAULT 1 CHECK (is_available IN (0, 1)),
    is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
    has_3d INTEGER NOT NULL DEFAULT 0 CHECK (has_3d IN (0, 1)),
    layers_3d TEXT NOT NULL DEFAULT '[]',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS whatsapp_orders (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
    items_count INTEGER NOT NULL CHECK (items_count > 0),
    delivery_type TEXT NOT NULL CHECK (delivery_type IN ('delivery', 'pickup')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug)`,
  `CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON users(tenant_id)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash)`,
  `CREATE INDEX IF NOT EXISTS idx_categories_tenant_sort ON categories(tenant_id, sort_order)`,
  `CREATE INDEX IF NOT EXISTS idx_menu_items_tenant_cat ON menu_items(tenant_id, category_id, sort_order)`,
  `CREATE TRIGGER IF NOT EXISTS trg_menu_items_max_limit
   BEFORE INSERT ON menu_items
   FOR EACH ROW
   WHEN (
     (SELECT COUNT(*) FROM menu_items WHERE tenant_id = NEW.tenant_id)
     >=
     (SELECT p.max_items FROM tenants t JOIN plans p ON p.id = t.plan_id WHERE t.id = NEW.tenant_id)
   )
   BEGIN
     SELECT RAISE(ABORT, 'Limite de itens do plano atingido. Faça upgrade do plano para cadastrar mais itens.');
   END`,
];

const SEED_STATEMENTS = [
  `INSERT OR IGNORE INTO plans (id, slug, name, description, price_cents, max_items, has_3d_viewer, is_active, sort_order) VALUES
    ('11111111-1111-4111-8111-111111111101', 'brasa-start', 'Brasa Start', 'Ideal para hamburguerias começando no cardápio digital com pedidos direto no WhatsApp.', 7900, 15, 1, 1, 1),
    ('11111111-1111-4111-8111-111111111102', 'brasa-pro', 'Brasa Pro', 'Para operações em crescimento com cardápio amplo, montador 3D completo e personalização total.', 14900, 50, 1, 1, 2),
    ('11111111-1111-4111-8111-111111111103', 'brasa-master', 'Brasa Master', 'Sem limites práticos de itens, suporte prioritário e toda a vitrine 3D para grandes cardápios.', 24900, 250, 1, 1, 3)`,
  `INSERT OR IGNORE INTO tenants (id, slug, name, tagline, whatsapp, primary_color, accent_color, opening_hours, delivery_enabled, pickup_enabled, delivery_fee_cents, min_order_cents, estimated_time_min, address, plan_id, status) VALUES
    ('22222222-2222-4222-8222-222222222201', 'brasa-blend', 'Brasa Blend Burger', 'Defumados na parrilla, pão brioche selado na manteiga e blends moídos todo dia.', '5511999999999', '#E85D2A', '#F5A623', '{"seg":"Fechado","ter":"18:00 - 23:00","qua":"18:00 - 23:00","qui":"18:00 - 23:30","sex":"18:00 - 00:00","sab":"17:00 - 00:00","dom":"17:00 - 23:00"}', 1, 1, 800, 2500, 35, 'Rua da Parrilla, 420 — Pinheiros, São Paulo/SP', '11111111-1111-4111-8111-111111111102', 'active')`,
  `INSERT OR IGNORE INTO categories (id, tenant_id, name, description, sort_order, is_active) VALUES
    ('33333333-3333-4333-8333-333333333301', '22222222-2222-4222-8222-222222222201', 'Artesanais na Brasa', 'Blends de 180g assados no carvão com crosta caramelizada.', 1, 1),
    ('33333333-3333-4333-8333-333333333302', '22222222-2222-4222-8222-222222222201', 'Smash Burgers', 'Discos prensados na chapa bem quente com borda crocante.', 2, 1),
    ('33333333-3333-4333-8333-333333333303', '22222222-2222-4222-8222-222222222201', 'Acompanhamentos', 'Porções crocantes para dividir ou acompanhar o seu burger.', 3, 1),
    ('33333333-3333-4333-8333-333333333304', '22222222-2222-4222-8222-222222222201', 'Bebidas', 'Refrigerantes artesanais, chás gelados e milkshakes.', 4, 1)`,
  `INSERT OR IGNORE INTO menu_items (id, tenant_id, category_id, name, description, price_cents, is_available, is_featured, has_3d, layers_3d, sort_order) VALUES
    ('44444444-4444-4444-8444-444444444401', '22222222-2222-4222-8222-222222222201', '33333333-3333-4333-8333-333333333301', 'Brasa Clássico 180g', 'Blend bovino 180g na parrilla, cheddar inglês derretido, bacon defumado, alface americana, tomate caqui, cebola roxa e molho da casa no brioche.', 3890, 1, 1, 1, '["pao_brioche_base","molho_casa","alface","tomate","carne_180g","cheddar","bacon","cebola_roxa","pao_brioche_topo"]', 1),
    ('44444444-4444-4444-8444-444444444402', '22222222-2222-4222-8222-222222222201', '33333333-3333-4333-8333-333333333301', 'Australiano Smoke', 'Pão australiano macio, blend 180g defumado, queijo prato, cebola caramelizada no melaço, picles artesanal e barbecue defumado.', 4290, 1, 1, 1, '["pao_australiano_base","barbecue","carne_180g","queijo_prato","cebola_caramelizada","picles","bacon","pao_australiano_topo"]', 2),
    ('44444444-4444-4444-8444-444444444403', '22222222-2222-4222-8222-222222222201', '33333333-3333-4333-8333-333333333301', 'Duplo Brasa Supremo', 'Dois blends de 180g, duplo cheddar cremoso, bacon crocante, onion rings e molho da casa no brioche tostado.', 5290, 1, 0, 1, '["pao_brioche_base","molho_casa","carne_180g","cheddar","carne_180g","cheddar","bacon","onion_rings","pao_brioche_topo"]', 3),
    ('44444444-4444-4444-8444-444444444404', '22222222-2222-4222-8222-222222222201', '33333333-3333-4333-8333-333333333302', 'Smash Duplo Cheddar', 'Dois discos smash de 90g prensados com crosta, duplo cheddar, picles e molho especial no brioche.', 3290, 1, 1, 1, '["pao_brioche_base","molho_casa","smash","cheddar","smash","cheddar","picles","pao_brioche_topo"]', 1),
    ('44444444-4444-4444-8444-444444444405', '22222222-2222-4222-8222-222222222201', '33333333-3333-4333-8333-333333333303', 'Batata Rústica com Páprica', 'Porção individual (250g) de batatas rústicas com casca, páprica defumada, alecrim e maionese da casa.', 1990, 1, 0, 0, '[]', 1),
    ('44444444-4444-4444-8444-444444444406', '22222222-2222-4222-8222-222222222201', '33333333-3333-4333-8333-333333333304', 'Soda Italiana de Limão Siciliano', 'Refrescante, preparada na hora com xarope artesanal de limão siciliano e hortelã (400ml).', 1290, 1, 0, 0, '[]', 1)`,
];

async function runBootstrap(db: D1Database): Promise<void> {
  await db.batch(SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)));

  const countRow = await db
    .prepare("SELECT COUNT(*) as total FROM plans")
    .first<{ total: number }>();

  if ((countRow?.total ?? 0) === 0) {
    await db.batch(SEED_STATEMENTS.map((sql) => db.prepare(sql)));
  }
}

export async function ensureDatabaseReady(db: D1Database): Promise<void> {
  if (!initPromise) {
    initPromise = runBootstrap(db).catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
}
