export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "owner" | "super_admin";
export type TenantStatus = "active" | "trial" | "suspended" | "inactive";
export type DeliveryType = "delivery" | "pickup";

export interface Database {
  public: {
    Tables: {
      plans: {
        Row: {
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
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string;
          price_cents?: number;
          max_items?: number;
          has_3d_viewer?: boolean;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          description?: string;
          price_cents?: number;
          max_items?: number;
          has_3d_viewer?: boolean;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      tenants: {
        Row: {
          id: string;
          slug: string;
          name: string;
          tagline: string;
          whatsapp: string;
          logo_url: string | null;
          primary_color: string;
          accent_color: string;
          opening_hours: Json;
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
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          tagline?: string;
          whatsapp?: string;
          logo_url?: string | null;
          primary_color?: string;
          accent_color?: string;
          opening_hours?: Json;
          delivery_enabled?: boolean;
          pickup_enabled?: boolean;
          delivery_fee_cents?: number;
          min_order_cents?: number;
          estimated_time_min?: number;
          address?: string;
          plan_id: string;
          status?: TenantStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          tagline?: string;
          whatsapp?: string;
          logo_url?: string | null;
          primary_color?: string;
          accent_color?: string;
          opening_hours?: Json;
          delivery_enabled?: boolean;
          pickup_enabled?: boolean;
          delivery_fee_cents?: number;
          min_order_cents?: number;
          estimated_time_min?: number;
          address?: string;
          plan_id?: string;
          status?: TenantStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tenants_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "plans";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: UserRole;
          tenant_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string;
          role?: UserRole;
          tenant_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: UserRole;
          tenant_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
        ];
      };
      categories: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          description: string;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          name: string;
          description?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          name?: string;
          description?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "categories_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
        ];
      };
      menu_items: {
        Row: {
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
          layers_3d: Json;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          category_id?: string | null;
          name: string;
          description?: string;
          price_cents: number;
          image_url?: string | null;
          is_available?: boolean;
          is_featured?: boolean;
          has_3d?: boolean;
          layers_3d?: Json;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          category_id?: string | null;
          name?: string;
          description?: string;
          price_cents?: number;
          image_url?: string | null;
          is_available?: boolean;
          is_featured?: boolean;
          has_3d?: boolean;
          layers_3d?: Json;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "menu_items_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "menu_items_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      whatsapp_orders: {
        Row: {
          id: string;
          tenant_id: string;
          total_cents: number;
          items_count: number;
          delivery_type: DeliveryType;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          total_cents: number;
          items_count: number;
          delivery_type: DeliveryType;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          total_cents?: number;
          items_count?: number;
          delivery_type?: DeliveryType;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "whatsapp_orders_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_my_role: {
        Args: Record<PropertyKey, never>;
        Returns: string | null;
      };
      get_my_tenant_id: {
        Args: Record<PropertyKey, never>;
        Returns: string | null;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
