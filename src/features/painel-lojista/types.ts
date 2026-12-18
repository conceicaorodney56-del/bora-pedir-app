import type { BurgerLayerId } from "@/features/visualizador-3d";
import type { Category, MenuItem, OpeningHoursMap } from "@/types/domain";

export interface OwnerMenuItem extends Omit<MenuItem, "layers_3d"> {
  layers_3d: BurgerLayerId[];
}

export interface OwnerOverviewStats {
  totalItems: number;
  availableItems: number;
  itemsWith3D: number;
  totalCategories: number;
  whatsappOrdersCount: number;
}

export type OwnerCategory = Category;
export type { OpeningHoursMap };
