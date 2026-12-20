import "server-only";

import type { BurgerLayerId } from "@/features/visualizador-3d";
import type {
  Category,
  DeliveryType,
  MenuItem,
  OpeningHoursMap,
  Plan,
  Profile,
  Tenant,
  TenantStatus,
} from "@/types/domain";
import { newId, nowIso } from "./helpers";

export interface DemoStoreState {
  plans: Plan[];
  tenants: Tenant[];
  profiles: Profile[];
  categories: Category[];
  items: MenuItem[];
  orders: Array<{
    id: string;
    tenant_id: string;
    total_cents: number;
    items_count: number;
    delivery_type: DeliveryType;
    created_at: string;
  }>;
}

const PLAN_START_ID = "11111111-1111-4111-8111-111111111101";
const PLAN_PRO_ID = "11111111-1111-4111-8111-111111111102";
const PLAN_MASTER_ID = "11111111-1111-4111-8111-111111111103";
export const DEMO_TENANT_ID = "22222222-2222-4222-8222-222222222201";
export const DEMO_OWNER_ID = "55555555-5555-4555-8555-555555555501";
export const DEMO_ADMIN_ID = "55555555-5555-4555-8555-555555555502";

function createInitialState(): DemoStoreState {
  const now = nowIso();
  const catArtesanais = "33333333-3333-4333-8333-333333333301";
  const catSmash = "33333333-3333-4333-8333-333333333302";
  const catAcomp = "33333333-3333-4333-8333-333333333303";
  const catBebidas = "33333333-3333-4333-8333-333333333304";

  return {
    plans: [
      {
        id: PLAN_START_ID,
        slug: "brasa-start",
        name: "Brasa Start",
        description:
          "Ideal para hamburguerias começando no cardápio digital com pedidos direto no WhatsApp.",
        price_cents: 7900,
        max_items: 15,
        has_3d_viewer: true,
        is_active: true,
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: PLAN_PRO_ID,
        slug: "brasa-pro",
        name: "Brasa Pro",
        description:
          "Para operações em crescimento com cardápio amplo, montador 3D completo e personalização total.",
        price_cents: 14900,
        max_items: 50,
        has_3d_viewer: true,
        is_active: true,
        sort_order: 2,
        created_at: now,
        updated_at: now,
      },
      {
        id: PLAN_MASTER_ID,
        slug: "brasa-master",
        name: "Brasa Master",
        description:
          "Sem limites práticos de itens, suporte prioritário e toda a vitrine 3D para grandes cardápios.",
        price_cents: 24900,
        max_items: 250,
        has_3d_viewer: true,
        is_active: true,
        sort_order: 3,
        created_at: now,
        updated_at: now,
      },
    ],
    tenants: [
      {
        id: DEMO_TENANT_ID,
        slug: "brasa-blend",
        name: "Brasa Blend Burger",
        tagline:
          "Defumados na parrilla, pão brioche selado na manteiga e blends moídos todo dia.",
        whatsapp: "5511999999999",
        logo_url: null,
        primary_color: "#E85D2A",
        accent_color: "#F5A623",
        opening_hours: {
          seg: "Fechado",
          ter: "18:00 - 23:00",
          qua: "18:00 - 23:00",
          qui: "18:00 - 23:30",
          sex: "18:00 - 00:00",
          sab: "17:00 - 00:00",
          dom: "17:00 - 23:00",
        },
        delivery_enabled: true,
        pickup_enabled: true,
        delivery_fee_cents: 800,
        min_order_cents: 2500,
        estimated_time_min: 35,
        address: "Rua da Parrilla, 420 — Pinheiros, São Paulo/SP",
        plan_id: PLAN_PRO_ID,
        status: "active",
        created_at: now,
        updated_at: now,
      },
    ],
    profiles: [
      {
        id: DEMO_OWNER_ID,
        email: "lojista@brasablend.demo",
        full_name: "Lojista Brasa Blend (Demo)",
        role: "owner",
        tenant_id: DEMO_TENANT_ID,
        created_at: now,
        updated_at: now,
      },
      {
        id: DEMO_ADMIN_ID,
        email: "admin@borapedir.demo",
        full_name: "Super Admin (Demo)",
        role: "super_admin",
        tenant_id: null,
        created_at: now,
        updated_at: now,
      },
    ],
    categories: [
      {
        id: catArtesanais,
        tenant_id: DEMO_TENANT_ID,
        name: "Artesanais na Brasa",
        description: "Blends de 180g assados no carvão com crosta caramelizada.",
        sort_order: 1,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: catSmash,
        tenant_id: DEMO_TENANT_ID,
        name: "Smash Burgers",
        description: "Discos prensados na chapa bem quente com borda crocante.",
        sort_order: 2,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: catAcomp,
        tenant_id: DEMO_TENANT_ID,
        name: "Acompanhamentos",
        description: "Porções crocantes para dividir ou acompanhar o seu burger.",
        sort_order: 3,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: catBebidas,
        tenant_id: DEMO_TENANT_ID,
        name: "Bebidas",
        description: "Refrigerantes artesanais, chás gelados e milkshakes.",
        sort_order: 4,
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    ],
    items: [
      {
        id: "44444444-4444-4444-8444-444444444401",
        tenant_id: DEMO_TENANT_ID,
        category_id: catArtesanais,
        name: "Brasa Clássico 180g",
        description:
          "Blend bovino 180g na parrilla, cheddar inglês derretido, bacon defumado, alface americana, tomate caqui, cebola roxa e molho da casa no brioche.",
        price_cents: 3890,
        image_url: null,
        is_available: true,
        is_featured: true,
        has_3d: true,
        layers_3d: [
          "pao_brioche_base",
          "molho_casa",
          "alface",
          "tomate",
          "carne_180g",
          "cheddar",
          "bacon",
          "cebola_roxa",
          "pao_brioche_topo",
        ] satisfies BurgerLayerId[],
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: "44444444-4444-4444-8444-444444444402",
        tenant_id: DEMO_TENANT_ID,
        category_id: catArtesanais,
        name: "Australiano Smoke",
        description:
          "Pão australiano macio, blend 180g defumado, queijo prato, cebola caramelizada no melaço, picles artesanal e barbecue defumado.",
        price_cents: 4290,
        image_url: null,
        is_available: true,
        is_featured: true,
        has_3d: true,
        layers_3d: [
          "pao_australiano_base",
          "barbecue",
          "carne_180g",
          "queijo_prato",
          "cebola_caramelizada",
          "picles",
          "bacon",
          "pao_australiano_topo",
        ] satisfies BurgerLayerId[],
        sort_order: 2,
        created_at: now,
        updated_at: now,
      },
      {
        id: "44444444-4444-4444-8444-444444444403",
        tenant_id: DEMO_TENANT_ID,
        category_id: catArtesanais,
        name: "Duplo Brasa Supremo",
        description:
          "Dois blends de 180g, duplo cheddar cremoso, bacon crocante, onion rings e molho da casa no brioche tostado.",
        price_cents: 5290,
        image_url: null,
        is_available: true,
        is_featured: false,
        has_3d: true,
        layers_3d: [
          "pao_brioche_base",
          "molho_casa",
          "carne_180g",
          "cheddar",
          "carne_180g",
          "cheddar",
          "bacon",
          "onion_rings",
          "pao_brioche_topo",
        ] satisfies BurgerLayerId[],
        sort_order: 3,
        created_at: now,
        updated_at: now,
      },
      {
        id: "44444444-4444-4444-8444-444444444404",
        tenant_id: DEMO_TENANT_ID,
        category_id: catSmash,
        name: "Smash Duplo Cheddar",
        description:
          "Dois discos smash de 90g prensados com crosta, duplo cheddar, picles e molho especial no brioche.",
        price_cents: 3290,
        image_url: null,
        is_available: true,
        is_featured: true,
        has_3d: true,
        layers_3d: [
          "pao_brioche_base",
          "molho_casa",
          "smash",
          "cheddar",
          "smash",
          "cheddar",
          "picles",
          "pao_brioche_topo",
        ] satisfies BurgerLayerId[],
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: "44444444-4444-4444-8444-444444444405",
        tenant_id: DEMO_TENANT_ID,
        category_id: catAcomp,
        name: "Batata Rústica com Páprica",
        description:
          "Porção individual (250g) de batatas rústicas com casca, páprica defumada, alecrim e maionese da casa.",
        price_cents: 1990,
        image_url: null,
        is_available: true,
        is_featured: false,
        has_3d: false,
        layers_3d: [],
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
      {
        id: "44444444-4444-4444-8444-444444444406",
        tenant_id: DEMO_TENANT_ID,
        category_id: catBebidas,
        name: "Soda Italiana de Limão Siciliano",
        description:
          "Refrescante, preparada na hora com xarope artesanal de limão siciliano e hortelã (400ml).",
        price_cents: 1290,
        image_url: null,
        is_available: true,
        is_featured: false,
        has_3d: false,
        layers_3d: [],
        sort_order: 1,
        created_at: now,
        updated_at: now,
      },
    ],
    orders: [
      {
        id: newId(),
        tenant_id: DEMO_TENANT_ID,
        total_cents: 8980,
        items_count: 2,
        delivery_type: "delivery",
        created_at: now,
      },
    ],
  };
}

const globalForDemo = globalThis as unknown as {
  __boraPedirDemoStore?: DemoStoreState;
};

export function getDemoStore(): DemoStoreState {
  if (!globalForDemo.__boraPedirDemoStore) {
    globalForDemo.__boraPedirDemoStore = createInitialState();
  }
  return globalForDemo.__boraPedirDemoStore;
}

export function updateDemoTenantSettings(
  tenantId: string,
  patch: Partial<{
    name: string;
    tagline: string;
    whatsapp: string;
    logo_url: string | null;
    primary_color: string;
    accent_color: string;
    address: string;
    delivery_enabled: boolean;
    pickup_enabled: boolean;
    delivery_fee_cents: number;
    min_order_cents: number;
    estimated_time_min: number;
    opening_hours: OpeningHoursMap;
    plan_id: string;
    status: TenantStatus;
  }>,
): Tenant | null {
  const store = getDemoStore();
  const target = store.tenants.find((t) => t.id === tenantId);
  if (!target) return null;
  Object.assign(target, patch, { updated_at: nowIso() });
  return target;
}
