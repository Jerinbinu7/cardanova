export interface GiftHamperSizeOption {
  id: string;
  weight: string;
  totalWeightGrams: number;
  weightPerSpiceGrams: number;
  title: string;
  subtitle: string;
  priceInr: number;
  originalPriceInr: number;
  badge?: string;
  boxDimensions: string;
  description: string;
  inStock: boolean;
}

export interface SpiceDetail {
  id: string;
  name: string;
  malayalamName?: string;
  sub: string;
  origin: string;
  grade: string;
  notes: string;
  position: 'Top-Left' | 'Top-Right' | 'Bottom-Left' | 'Bottom-Right';
  imageFallback?: string;
}

export interface GiftHamperCustomization {
  occasion: string;
  recipientName: string;
  customMessage: string;
  sleeveTheme: 'emerald-gold' | 'festive-crimson' | 'royal-black-gold';
}
