export type BurgerLayerId =
  | "pao_brioche_base"
  | "pao_brioche_topo"
  | "pao_australiano_base"
  | "pao_australiano_topo"
  | "carne_180g"
  | "smash"
  | "frango_crispy"
  | "cheddar"
  | "queijo_prato"
  | "bacon"
  | "alface"
  | "tomate"
  | "cebola_roxa"
  | "cebola_caramelizada"
  | "picles"
  | "ovo"
  | "onion_rings"
  | "molho_casa"
  | "barbecue";

export type BurgerLayerGroup = "paes" | "proteinas" | "queijos" | "extras" | "molhos";

export interface BurgerLayerSpec {
  id: BurgerLayerId;
  label: string;
  shortLabel: string;
  group: BurgerLayerGroup;
  height: number;
  radius: number;
  swatchColor: string;
}

export interface BurgerViewer3DProps {
  layers: BurgerLayerId[];
  title?: string;
  imageUrl?: string | null;
  heightClassName?: string;
  interactive?: boolean;
  showControls?: boolean;
  paused?: boolean;
  forceFallback?: boolean;
  className?: string;
}
