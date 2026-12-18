-- ============================================================================
-- Bora Pedir — Schema Inicial (0001_schema.sql)
-- Multitenant: plans, tenants, profiles, categories, menu_items, whatsapp_orders
-- Inclui: triggers, funções auxiliares RLS, políticas RLS e bucket menu-assets
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Tabelas
-- ----------------------------------------------------------------------------

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null,
  description text not null default '',
  price_cents integer not null default 0 check (price_cents >= 0),
  max_items integer not null default 15 check (max_items > 0),
  has_3d_viewer boolean not null default true,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null,
  tagline text not null default '',
  whatsapp text not null default '',
  logo_url text,
  primary_color text not null default '#E85D2A' check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  accent_color text not null default '#F5A623' check (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  opening_hours jsonb not null default '{}'::jsonb,
  delivery_enabled boolean not null default true,
  pickup_enabled boolean not null default true,
  delivery_fee_cents integer not null default 0 check (delivery_fee_cents >= 0),
  min_order_cents integer not null default 0 check (min_order_cents >= 0),
  estimated_time_min integer not null default 35 check (estimated_time_min > 0),
  address text not null default '',
  plan_id uuid not null references public.plans(id) on delete restrict,
  status text not null default 'active' check (status in ('active', 'trial', 'suspended', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'owner' check (role in ('owner', 'super_admin')),
  tenant_id uuid references public.tenants(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  image_url text,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  has_3d boolean not null default false,
  layers_3d jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.whatsapp_orders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  total_cents integer not null check (total_cents >= 0),
  items_count integer not null check (items_count > 0),
  delivery_type text not null check (delivery_type in ('delivery', 'pickup')),
  created_at timestamptz not null default now()
);

-- Índices para consultas multitenant rápidas
create index if not exists idx_tenants_slug on public.tenants(slug);
create index if not exists idx_tenants_status on public.tenants(status);
create index if not exists idx_profiles_tenant_id on public.profiles(tenant_id);
create index if not exists idx_categories_tenant_sort on public.categories(tenant_id, sort_order);
create index if not exists idx_menu_items_tenant_cat on public.menu_items(tenant_id, category_id, sort_order);
create index if not exists idx_whatsapp_orders_tenant_created on public.whatsapp_orders(tenant_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 2. Funções utilitárias e triggers
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_plans_updated_at on public.plans;
create trigger trg_plans_updated_at
  before update on public.plans
  for each row execute function public.set_updated_at();

drop trigger if exists trg_tenants_updated_at on public.tenants;
create trigger trg_tenants_updated_at
  before update on public.tenants
  for each row execute function public.set_updated_at();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists trg_menu_items_updated_at on public.menu_items;
create trigger trg_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.set_updated_at();

-- Helpers SECURITY DEFINER para evitar recursão em policies sobre profiles
create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.get_my_tenant_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select tenant_id from public.profiles where id = auth.uid();
$$;

-- Garante limite plans.max_items também no nível de banco
create or replace function public.enforce_tenant_max_items()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_max_items integer;
  v_current_count integer;
begin
  select p.max_items
    into v_max_items
    from public.tenants t
    join public.plans p on p.id = t.plan_id
   where t.id = new.tenant_id;

  if v_max_items is null then
    raise exception 'Loja ou plano inválido para cadastro de item.';
  end if;

  select count(*)
    into v_current_count
    from public.menu_items
   where tenant_id = new.tenant_id;

  if v_current_count >= v_max_items then
    raise exception 'Limite de itens do plano atingido (% itens). Faça upgrade do plano para cadastrar mais itens.', v_max_items;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_menu_items_max_limit on public.menu_items;
create trigger trg_menu_items_max_limit
  before insert on public.menu_items
  for each row execute function public.enforce_tenant_max_items();

-- Impede que lojista (owner) altere plan_id, status ou slug da própria loja
create or replace function public.prevent_owner_sensitive_tenant_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and coalesce(public.get_my_role(), '') <> 'super_admin' then
    if new.plan_id is distinct from old.plan_id
      or new.status is distinct from old.status
      or new.slug is distinct from old.slug then
      raise exception 'Apenas o administrador da plataforma pode alterar plano, status ou slug da loja.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_tenants_protect_sensitive on public.tenants;
create trigger trg_tenants_protect_sensitive
  before update on public.tenants
  for each row execute function public.prevent_owner_sensitive_tenant_update();

-- ----------------------------------------------------------------------------
-- 3. Row Level Security (RLS)
-- ----------------------------------------------------------------------------

alter table public.plans enable row level security;
alter table public.tenants enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.whatsapp_orders enable row level security;

-- PLANS
drop policy if exists "plans_public_read_active" on public.plans;
create policy "plans_public_read_active" on public.plans
  for select using (is_active = true or public.get_my_role() = 'super_admin');

drop policy if exists "plans_admin_all" on public.plans;
create policy "plans_admin_all" on public.plans
  for all using (public.get_my_role() = 'super_admin')
  with check (public.get_my_role() = 'super_admin');

-- TENANTS
drop policy if exists "tenants_public_read_active" on public.tenants;
create policy "tenants_public_read_active" on public.tenants
  for select using (
    status in ('active', 'trial')
    or id = public.get_my_tenant_id()
    or public.get_my_role() = 'super_admin'
  );

drop policy if exists "tenants_owner_update_own" on public.tenants;
create policy "tenants_owner_update_own" on public.tenants
  for update using (id = public.get_my_tenant_id() and public.get_my_role() = 'owner')
  with check (id = public.get_my_tenant_id() and public.get_my_role() = 'owner');

drop policy if exists "tenants_admin_all" on public.tenants;
create policy "tenants_admin_all" on public.tenants
  for all using (public.get_my_role() = 'super_admin')
  with check (public.get_my_role() = 'super_admin');

-- PROFILES
drop policy if exists "profiles_read_own_or_admin" on public.profiles;
create policy "profiles_read_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.get_my_role() = 'super_admin');

drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_admin_all" on public.profiles
  for all using (public.get_my_role() = 'super_admin')
  with check (public.get_my_role() = 'super_admin');

-- CATEGORIES
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
  for select using (
    (
      is_active = true
      and exists (
        select 1 from public.tenants t
         where t.id = categories.tenant_id
           and t.status in ('active', 'trial')
      )
    )
    or tenant_id = public.get_my_tenant_id()
    or public.get_my_role() = 'super_admin'
  );

drop policy if exists "categories_owner_manage" on public.categories;
create policy "categories_owner_manage" on public.categories
  for all using (
    (tenant_id = public.get_my_tenant_id() and public.get_my_role() = 'owner')
    or public.get_my_role() = 'super_admin'
  )
  with check (
    (tenant_id = public.get_my_tenant_id() and public.get_my_role() = 'owner')
    or public.get_my_role() = 'super_admin'
  );

-- MENU_ITEMS
drop policy if exists "menu_items_public_read" on public.menu_items;
create policy "menu_items_public_read" on public.menu_items
  for select using (
    (
      is_available = true
      and exists (
        select 1 from public.tenants t
         where t.id = menu_items.tenant_id
           and t.status in ('active', 'trial')
      )
    )
    or tenant_id = public.get_my_tenant_id()
    or public.get_my_role() = 'super_admin'
  );

drop policy if exists "menu_items_owner_manage" on public.menu_items;
create policy "menu_items_owner_manage" on public.menu_items
  for all using (
    (tenant_id = public.get_my_tenant_id() and public.get_my_role() = 'owner')
    or public.get_my_role() = 'super_admin'
  )
  with check (
    (tenant_id = public.get_my_tenant_id() and public.get_my_role() = 'owner')
    or public.get_my_role() = 'super_admin'
  );

-- WHATSAPP_ORDERS
drop policy if exists "whatsapp_orders_public_insert" on public.whatsapp_orders;
create policy "whatsapp_orders_public_insert" on public.whatsapp_orders
  for insert with check (
    exists (
      select 1 from public.tenants t
       where t.id = whatsapp_orders.tenant_id
         and t.status in ('active', 'trial')
    )
  );

drop policy if exists "whatsapp_orders_owner_or_admin_read" on public.whatsapp_orders;
create policy "whatsapp_orders_owner_or_admin_read" on public.whatsapp_orders
  for select using (
    tenant_id = public.get_my_tenant_id()
    or public.get_my_role() = 'super_admin'
  );

-- ----------------------------------------------------------------------------
-- 4. Storage Bucket: menu-assets (fotos dos itens e logos das lojas)
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('menu-assets', 'menu-assets', true)
on conflict (id) do nothing;

drop policy if exists "menu_assets_public_read" on storage.objects;
create policy "menu_assets_public_read" on storage.objects
  for select using (bucket_id = 'menu-assets');

drop policy if exists "menu_assets_owner_write" on storage.objects;
create policy "menu_assets_owner_write" on storage.objects
  for insert with check (
    bucket_id = 'menu-assets'
    and (
      public.get_my_role() = 'super_admin'
      or (
        public.get_my_role() = 'owner'
        and (storage.foldername(name))[1] = public.get_my_tenant_id()::text
      )
    )
  );

drop policy if exists "menu_assets_owner_update" on storage.objects;
create policy "menu_assets_owner_update" on storage.objects
  for update using (
    bucket_id = 'menu-assets'
    and (
      public.get_my_role() = 'super_admin'
      or (
        public.get_my_role() = 'owner'
        and (storage.foldername(name))[1] = public.get_my_tenant_id()::text
      )
    )
  );

drop policy if exists "menu_assets_owner_delete" on storage.objects;
create policy "menu_assets_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'menu-assets'
    and (
      public.get_my_role() = 'super_admin'
      or (
        public.get_my_role() = 'owner'
        and (storage.foldername(name))[1] = public.get_my_tenant_id()::text
      )
    )
  );
