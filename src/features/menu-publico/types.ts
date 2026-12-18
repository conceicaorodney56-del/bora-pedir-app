import type { BurgerLayerId } from "@/features/visualizador-3d";
import type { Category, DeliveryType, MenuItem, OpeningHoursMap, Tenant } from "@/types/domain";

export interface PublicMenuItem extends Omit<MenuItem, "layers_3d"> {
  layers_3d: BurgerLayerId[];
}

export interface PublicMenuData {
  tenant: Tenant;
  openingHours: OpeningHoursMap;
  has3DViewer: boolean;
  categories: Category[];
  items: PublicMenuItem[];
}

export type PublicMenuResult =
  | { status: "ok"; data: PublicMenuData }
  | { status: "not_found" }
  | { status: "unconfigured"; message: string }
  | { status: "error"; message: string };

export interface CartItem {
  key: string;
  itemId: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  notes: string;
  imageUrl: string | null;
}

export interface CheckoutFormValues {
  customerName: string;
  deliveryType: DeliveryType;
  address: string;
  paymentMethod: "Pix" | "Cartão na entrega" | "Dinheiro";
  changeFor: string;
  notes: string;
}
