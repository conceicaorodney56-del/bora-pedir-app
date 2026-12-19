import type {
  Category,
  MenuItem,
  OpeningHoursMap,
  Plan,
  Profile,
  Tenant,
  TenantStatus,
  UserRole,
  WeekdayKey,
} from "@/types/domain";

const WEEKDAY_KEYS: WeekdayKey[] = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"];

export function newId(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function toBool(value: unknown): boolean {
  return value === 1 || value === true || value === "1";
}

export function boolToInt(value: boolean): number {
  return value ? 1 : 0;
}

export function parseOpeningHoursJson(raw: unknown): OpeningHoursMap {
  let obj: unknown = raw;
  if (typeof raw === "string") {
    try {
      obj = JSON.parse(raw);
    } catch {
      return {};
    }
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    return {};
  }
  const source = obj as Record<string, unknown>;
  const out: OpeningHoursMap = {};
  for (const key of WEEKDAY_KEYS) {
    const val = source[key];
    if (typeof val === "string" && val.trim().length > 0) {
      out[key] = val.trim();
    }
  }
  return out;
}

export function parseJsonArray(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export interface D1PlanRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  max_items: number;
  has_3d_viewer: number;
  is_active: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface D1TenantRow {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  whatsapp: string;
  logo_url: string | null;
  primary_color: string;
  accent_color: string;
  opening_hours: string;
  delivery_enabled: number;
  pickup_enabled: number;
  delivery_fee_cents: number;
  min_order_cents: number;
  estimated_time_min: number;
  address: string;
  plan_id: string;
  status: TenantStatus;
  created_at: string;
  updated_at: string;
}

export interface D1UserRow {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: UserRole;
  tenant_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface D1CategoryRow {
  id: string;
  tenant_id: string;
  name: string;
  description: string;
  sort_order: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface D1MenuItemRow {
  id: string;
  tenant_id: string;
  category_id: string | null;
  name: string;
  description: string;
  price_cents: number;
  image_url: string | null;
  is_available: number;
  is_featured: number;
  has_3d: number;
  layers_3d: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export function mapPlanRow(row: D1PlanRow): Plan {
  return {
    ...row,
    has_3d_viewer: toBool(row.has_3d_viewer),
    is_active: toBool(row.is_active),
  };
}

export function mapTenantRow(row: D1TenantRow): Tenant {
  return {
    ...row,
    opening_hours: parseOpeningHoursJson(row.opening_hours),
    delivery_enabled: toBool(row.delivery_enabled),
    pickup_enabled: toBool(row.pickup_enabled),
  };
}

export function mapProfileRow(row: Omit<D1UserRow, "password_hash">): Profile {
  return {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    role: row.role,
    tenant_id: row.tenant_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapCategoryRow(row: D1CategoryRow): Category {
  return {
    ...row,
    is_active: toBool(row.is_active),
  };
}

export function mapMenuItemRow(row: D1MenuItemRow): MenuItem {
  return {
    ...row,
    is_available: toBool(row.is_available),
    is_featured: toBool(row.is_featured),
    has_3d: toBool(row.has_3d),
    layers_3d: parseJsonArray(row.layers_3d),
  };
}
