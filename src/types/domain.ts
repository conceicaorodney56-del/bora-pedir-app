import type { Database, DeliveryType, TenantStatus, UserRole } from "./database";

export type Plan = Database["public"]["Tables"]["plans"]["Row"];
export type Tenant = Database["public"]["Tables"]["tenants"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type MenuItem = Database["public"]["Tables"]["menu_items"]["Row"];
export type WhatsappOrder = Database["public"]["Tables"]["whatsapp_orders"]["Row"];

export type { DeliveryType, TenantStatus, UserRole };

export type WeekdayKey = "seg" | "ter" | "qua" | "qui" | "sex" | "sab" | "dom";

export type OpeningHoursMap = Partial<Record<WeekdayKey, string>>;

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
