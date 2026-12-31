import {
  readLocalConfig,
  writeLocalConfig,
  fetchRemoteConfig,
  saveRemoteConfig,
} from './storefrontConfigService';

export type CategoryBadgeTone = 'live' | 'gold' | 'soon' | 'b2b';
export type CategoryTarget = 'packets' | 'gifting' | 'whole-spices' | 'export';

export interface ShopCategoryCard {
  id: string;
  title: string;
  serviceTag: string;
  description: string;
  highlights: string[];
  badge: string;
  badgeTone: CategoryBadgeTone;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  target: CategoryTarget;
  mediaType?: 'image' | 'video';
  videoUrl?: string;
  offerText?: string;
  promoLinkUrl?: string;
}

export interface ShopCategoriesConfig {
  eyebrow: string;
  heading: string;
  subheading: string;
  ctaLinkLabel: string;
  items: ShopCategoryCard[];
}

export const SHOP_CATEGORIES_STORAGE_KEY = 'cardanova_shop_categories_config';
export const SHOP_CATEGORIES_EVENT = 'cardanova_categories_updated';
const REMOTE_KEY = 'shop_categories';

export const DEFAULT_SHOP_CATEGORIES_CONFIG: ShopCategoriesConfig = {
  eyebrow: 'Our Services · Choose Your Store',
  heading: 'Shop by Category',
  subheading:
    'Select the Cardanova service built for you — everyday Kerala cardamom packs, custom-quantity spice gift hampers, upcoming whole spices, or B2B wholesale & export.',
  ctaLinkLabel: 'Open Domestic Shop',
  items: [
    {
      id: 'cardamom-retail',
      title: 'Green Cardamom Retail',
      serviceTag: 'Elaichi · Pan-India Shop',
      description:
        'Direct-from-Idukki retail packs for Indian homes & kitchens. Choose glass bottles, luxury square boxes, or aroma-lock pouches (50g to 1kg).',
      highlights: ['50g – 1kg Formats', 'Direct UPI Pay'],
      badge: 'Available Now',
      badgeTone: 'live',
      ctaLabel: 'Open Shop Page',
      image: '/images/pouch-8.5mm-royal.jpg',
      imageAlt: 'Cardanova 8.5mm Royal Extra Bold Idukki Green Cardamom pouch',
      target: 'packets',
    },
    {
      id: 'gifting',
      title: 'Spice Gift Hampers',
      serviceTag: '1 pc to Bulk Custom Pieces',
      description:
        'Curated 4-in-1 Kerala spice hampers for Diwali, weddings & corporate gifting. Order 1 pc, 2 pcs, 10 pcs, or any custom quantity with your sleeve message.',
      highlights: ['Custom Piece Count', 'Printed Sleeve'],
      badge: 'Gifting Service',
      badgeTone: 'gold',
      ctaLabel: 'Explore Gift Hampers',
      image: '/images/cardanova-gift-hamper-4spices.jpg',
      imageAlt:
        'Cardanova 4-in-1 Kerala spice gift hamper with cinnamon, pepper, cloves, and cardamom',
      target: 'gifting',
    },
    {
      id: 'whole-spices',
      title: 'Promotional Showcase',
      serviceTag: 'Offers · Ads · Spotlights',
      description:
        'Discover seasonal offers, featured Kerala spice releases, product advertisements, and exclusive festive bundles updated from the admin panel.',
      highlights: ['Seasonal Offers', 'Photo & Video Ads'],
      badge: 'Featured Offer',
      badgeTone: 'gold',
      ctaLabel: 'Explore Offer',
      image: '/images/pepper-hero-2.jpg',
      imageAlt: 'Cardanova promotional showcase featuring Kerala spices and offers',
      target: 'whole-spices',
      mediaType: 'image',
      offerText: 'Special Offer',
    },
    {
      id: 'bulk-export',
      title: 'Bulk & Global Export',
      serviceTag: 'Wholesale · 50 kg+ MOQ',
      description:
        'Sieve-calibrated B2B cardamom supply (6.0mm–8.5mm+) for wholesalers, caterers, sweets makers & international importers with lab CoAs & FOB/CIF dispatch.',
      highlights: ['FOB / CIF Ready', 'Spices Board'],
      badge: 'B2B Service',
      badgeTone: 'b2b',
      ctaLabel: 'View Export Catalogue',
      image: '/images/cardamom-8.5mm.jpg',
      imageAlt: 'Extra bold 8.5mm green cardamom pods for wholesale and export',
      target: 'export',
    },
  ],
};

export const shopCategoriesService = {
  getConfig(): ShopCategoriesConfig {
    const stored = readLocalConfig<Partial<ShopCategoriesConfig>>(
      SHOP_CATEGORIES_STORAGE_KEY,
      {}
    );
    return {
      ...DEFAULT_SHOP_CATEGORIES_CONFIG,
      ...stored,
      items:
        Array.isArray(stored.items) && stored.items.length > 0
          ? stored.items
          : DEFAULT_SHOP_CATEGORIES_CONFIG.items,
    };
  },

  async saveConfig(
    config: ShopCategoriesConfig
  ): Promise<{ synced: boolean; error?: string }> {
    writeLocalConfig(SHOP_CATEGORIES_STORAGE_KEY, SHOP_CATEGORIES_EVENT, config);
    return saveRemoteConfig(REMOTE_KEY, config);
  },

  async syncFromSupabase(): Promise<ShopCategoriesConfig> {
    const remote = await fetchRemoteConfig<ShopCategoriesConfig>(REMOTE_KEY);
    if (remote && Array.isArray(remote.items) && remote.items.length > 0) {
      const merged: ShopCategoriesConfig = {
        ...DEFAULT_SHOP_CATEGORIES_CONFIG,
        ...remote,
      };
      writeLocalConfig(SHOP_CATEGORIES_STORAGE_KEY, SHOP_CATEGORIES_EVENT, merged);
      return merged;
    }
    return this.getConfig();
  },
};
