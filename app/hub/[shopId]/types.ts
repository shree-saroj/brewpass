export interface LoyaltyProgram {
  id: string;
  name: string;
  description: string | null;
  stampGoal: number;
  reward: string;
  stampLogo: string | null;
  themeColor: string | null;
}

export interface ShopInfo {
  name: string;
  address: string | null;
  stampGoal: number;
  reward: string;
  stampLogo: string | null;
  shopLogo: string | null;
  themeColor: string | null;
  facebook?: string | null;
  youtube?: string | null;
  tiktok?: string | null;
  instagram?: string | null;
  googleMaps?: string | null;
  googleMapsIframeLink?: string | null;
  offers: Offer[];
  locationSet?: boolean;
  latitude?: number | null;
  longitude?: number | null;
  radiusMeters?: number | null;
  loyaltyPrograms: LoyaltyProgram[];
}

export interface Offer {
  id: string;
  title: string;
  description: string | null;
  emoji: string;
  validUntil: string | null;
}

export interface CustomerCardInfo {
  id: string;
  activeStamps: number;
  stampGoal: number;
  reward: string;
  themeColor?: string | null;
  stampLogo?: string | null;
  shopLogo?: string | null;
  shopName?: string;
  isRewardReady?: boolean;
  programId?: string;
  programName?: string;
}

export interface CustomerData {
  exists: boolean;
  shopName: string;
  stampGoal: number;
  reward: string;
  customer?: { name: string | null; phone: string };
  activeStamps?: number;
  totalStamps?: number;
  totalRedemptions?: number;
  isRewardReady?: boolean;
  stampLogo?: string | null;
  shopLogo?: string | null;
  themeColor?: string | null;
  history?: string[];
  defaultCard?: CustomerCardInfo | null;
  programCards?: CustomerCardInfo[];
  cards?: CustomerCardInfo[];
}

export interface RequestResult {
  alreadyPending: boolean;
  customer?: { name: string | null; phone: string };
  activeStamps?: number;
  stampGoal?: number;
  reward?: string;
  stampLogo?: string | null;
  shopLogo?: string | null;
  themeColor?: string | null;
  programId?: string;
  programName?: string;
}

export interface PageMeta {
  label?: string;
  title?: string;
  description?: string;
  icon?: string;
  accent?: string;
}

export function rc(hex: string, a: number) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16),
    g = parseInt(h.slice(2, 4), 16),
    b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}
