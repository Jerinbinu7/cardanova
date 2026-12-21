import { GiftHamperSizeOption, SpiceDetail } from '../types/giftHamper';

export const FOUR_MAIN_SPICES: SpiceDetail[] = [
  {
    id: 'cinnamon',
    name: 'Ceylon Cinnamon Rolls',
    malayalamName: 'കറുവപ്പട്ട',
    sub: 'True Hand-Rolled Cinnamon Quills',
    origin: 'Kerala Spice Foothills',
    grade: 'C5 Extra Special Hand-Rolled',
    notes: 'Delicate, sweet woodsy aroma with micro-thin layers. Zero cassia, pure culinary elegance.',
    position: 'Top-Left',
    imageFallback: '/images/cardamom-hero-1.jpg',
  },
  {
    id: 'black-pepper',
    name: 'Tellicherry Black Pepper',
    malayalamName: 'കുരുമുളക്',
    sub: 'Bold TGSEB Whole Peppercorns',
    origin: 'Malabar Coast & Idukki, Kerala',
    grade: 'TGSEB 4.75mm+ Bold Reserve',
    notes: 'The King of Spices. High piperine concentration, warm floral bite, and citrus undertones.',
    position: 'Top-Right',
    imageFallback: '/images/pepper-hero-2.jpg',
  },
  {
    id: 'cloves',
    name: 'Handpicked Whole Cloves',
    malayalamName: 'ഗ്രാമ്പൂ',
    sub: 'Aromatic Sun-Dried Flower Buds',
    origin: 'High Ranges of Idukki, Kerala',
    grade: 'Hand-Selected Grade A Head-Intact',
    notes: 'Intense warming essential oil (eugenol), prized for royal curries, biryanis, and festive chai.',
    position: 'Bottom-Left',
    imageFallback: '/images/cardamom-mixed.jpg',
  },
  {
    id: 'cardamom',
    name: 'Extra Bold Green Cardamom',
    malayalamName: 'ഏലക്കായ്',
    sub: '8.0mm+ Alleppey Green Cardamom',
    origin: 'Vandanmedu & Santhanpara, Idukki',
    grade: 'Single-Origin 8.0mm+ Estate Reserve',
    notes: 'The Queen of Spices. Estate flue-cured at source to preserve vibrant green luster and sweet menthol oils.',
    position: 'Bottom-Right',
    imageFallback: '/images/cardamom-8.5mm.jpg',
  },
];

export const GIFT_HAMPER_SIZES: GiftHamperSizeOption[] = [
  {
    id: 'hamper-200g',
    weight: '200g (50g × 4 Spices)',
    totalWeightGrams: 200,
    weightPerSpiceGrams: 50,
    title: 'Classic Festive Box',
    subtitle: '50g each of Cinnamon, Pepper, Cloves & Cardamom',
    priceInr: 899,
    originalPriceInr: 1199,
    badge: 'Festive Token',
    boxDimensions: '16 cm × 16 cm × 4 cm',
    description: 'A refined introduction to Kerala single-origin spices. Beautifully packaged in an airtight crystal-clear 4-compartment presentation box.',
    inStock: true,
  },
  {
    id: 'hamper-400g',
    weight: '400g (100g × 4 Spices)',
    totalWeightGrams: 400,
    weightPerSpiceGrams: 100,
    title: 'Signature Heritage Hamper',
    subtitle: '100g each of Cinnamon, Pepper, Cloves & Cardamom',
    priceInr: 1599,
    originalPriceInr: 2199,
    badge: 'Most Popular • As Pictured',
    boxDimensions: '20 cm × 20 cm × 5 cm',
    description: 'Our flagship 4-in-1 spice gift box with custom gold-foil decorative sleeve. Ideal for Diwali, weddings, corporate milestones, and loved ones.',
    inStock: true,
  },
  {
    id: 'hamper-800g',
    weight: '800g (200g × 4 Spices)',
    totalWeightGrams: 800,
    weightPerSpiceGrams: 200,
    title: 'Grand Imperial Reserve Hamper',
    subtitle: '200g each of Cinnamon, Pepper, Cloves & Cardamom',
    priceInr: 2899,
    originalPriceInr: 3799,
    badge: 'Royal Connoisseur Edition',
    boxDimensions: '26 cm × 26 cm × 6 cm',
    description: 'An opulent culinary treasure chest for connoisseurs and VIP corporate gifting. Generous portions of Kerala’s finest export-grade spices.',
    inStock: true,
  },
];

export const OCCASION_PRESETS = [
  { label: 'Happy Diwali', sub: 'Festival of Lights' },
  { label: 'Season’s Greetings', sub: 'A Gift of Goodness' },
  { label: 'Happy New Year', sub: 'Health & Abundance' },
  { label: 'Wedding Blessings', sub: 'With Love & Best Wishes' },
  { label: 'Corporate Appreciation', sub: 'With Warm Regards' },
  { label: 'Warm Wishes', sub: 'From God’s Own Country' },
];

export const SLEEVE_THEMES = [
  {
    id: 'emerald-gold' as const,
    name: 'Emerald & Gold',
    badgeBg: 'bg-[#0E2813]',
    bandGradient: 'linear-gradient(90deg, #07190A 0%, #0E2813 50%, #07190A 100%)',
    border: 'border-[#C5A046]',
    accentColor: '#C5A046',
  },
  {
    id: 'festive-crimson' as const,
    name: 'Festive Crimson',
    badgeBg: 'bg-[#3D0A0A]',
    bandGradient: 'linear-gradient(90deg, #2A0505 0%, #4D0E0E 50%, #2A0505 100%)',
    border: 'border-[#E2BF63]',
    accentColor: '#E2BF63',
  },
  {
    id: 'royal-black-gold' as const,
    name: 'Royal Obsidian',
    badgeBg: 'bg-[#121212]',
    bandGradient: 'linear-gradient(90deg, #0A0A0A 0%, #1A1A1A 50%, #0A0A0A 100%)',
    border: 'border-[#C5A046]',
    accentColor: '#E8CA72',
  },
];

export interface GiftQuantityTier {
  id: string;
  pieces: number;
  label: string;
  sublabel: string;
  discountPercent: number;
  badge?: string;
}

export const GIFT_QUANTITY_TIERS: GiftQuantityTier[] = [
  { id: 'qty-1', pieces: 1, label: '1 pc', sublabel: 'Personal Gift', discountPercent: 0 },
  { id: 'qty-2', pieces: 2, label: '2 pcs', sublabel: 'Duo Set', discountPercent: 5 },
  { id: 'qty-5', pieces: 5, label: '5 pcs', sublabel: 'Family Pack', discountPercent: 8 },
  { id: 'qty-10', pieces: 10, label: '10 pcs', sublabel: 'Festive / Team', discountPercent: 12, badge: 'Popular' },
  { id: 'qty-25', pieces: 25, label: '25 pcs', sublabel: 'Wedding / Event', discountPercent: 16 },
  { id: 'qty-50', pieces: 50, label: '50 pcs', sublabel: 'Corporate Pack', discountPercent: 20, badge: 'Best Value' },
];

export function getTierDiscountPercent(pieces: number): number {
  if (pieces >= 50) return 20;
  if (pieces >= 25) return 16;
  if (pieces >= 10) return 12;
  if (pieces >= 5) return 8;
  if (pieces >= 2) return 5;
  return 0;
}

export function getTierLabel(pieces: number): string {
  if (pieces >= 50) return 'Corporate Grand Tier (50+ pcs)';
  if (pieces >= 25) return 'Wedding & Event Tier (25–49 pcs)';
  if (pieces >= 10) return 'Festive & Team Tier (10–24 pcs)';
  if (pieces >= 5) return 'Family Pack Tier (5–9 pcs)';
  if (pieces >= 2) return 'Duo Set Tier (2–4 pcs)';
  return 'Single Gift Box (1 pc)';
}
