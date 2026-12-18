import type { Plan, Tenant, TenantStatus } from "@/types/domain";

export interface PlanDistributionItem {
  planId: string;
  planName: string;
  count: number;
}

export interface AdminMetrics {
  totalTenants: number;
  activeTenants: number;
  trialTenants: number;
  pausedTenants: number;
  totalItems: number;
  totalWhatsappOrders: number;
  planDistribution: PlanDistributionItem[];
}

export interface AdminTenantRow {
  tenant: Tenant;
  planName: string;
  planMaxItems: number;
  ownerEmail: string | null;
  ownerName: string | null;
  itemCount: number;
}

export interface AdminPlanRow {
  plan: Plan;
  tenantsCount: number;
}

export type { TenantStatus };
