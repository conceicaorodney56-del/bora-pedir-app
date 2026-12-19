export type UserRole = "owner" | "super_admin";
export type TenantStatus = "active" | "trial" | "suspended" | "inactive";
export type DeliveryType = "delivery" | "pickup";

export type WeekdayKey = "seg" | "ter" | "qua" | "qui" | "sex" | "sab" | "dom";

export type OpeningHoursMap = Partial<Record<WeekdayKey, string>>;

export interface Plan {
  id: string;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  max_items: number;
  has_3d_viewer: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  whatsapp: string;
  logo_url: string | null;
  primary_color: string;
  accent_color: string;
  opening_hours: OpeningHoursMap;
  delivery_enabled: boolean;
  pickup_enabled: boolean;
  delivery_fee_cents: number;
  min_order_cents: number;
  estimated_time_min: number;
  address: string;
  plan_id: string;
  status: TenantStatus;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  tenant_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  tenant_id: string;
  name: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  tenant_id: string;
  category_id: string | null;
  name: string;
  description: string;
  price_cents: number;
  image_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  has_3d: boolean;
  layers_3d: unknown;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface WhatsappOrder {
  id: string;
  tenant_id: string;
  total_cents: number;
  items_count: number;
  delivery_type: DeliveryType;
  created_at: string;
}

export const WEEKDAY_LABELS: Record<WeekdayKey, string> = {
  seg: "Segunda",
  ter: "Terça",
  qua: "Quarta",
  qui: "Quinta",
  sex: "Sexta",
  sab: "Sábado",
  dom: "Domingo",
};

export const TENANT_STATUS_LABELS: Record<TenantStatus, string> = {
  active: "Ativa",
  trial: "Teste",
  suspended: "Suspensa",
  inactive: "Inativa",
};

export type ActionResult<T = void> =
  | { ok: true; data: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
