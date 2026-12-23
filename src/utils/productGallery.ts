export interface ProductDetailData {
  id: string;
  title: string;
  subtitle: string;
  packagingType: string;
  weight: string;
  gradeBadge: string;
  description: string;
  idealFor: string;
  priceInr: number;
  originalPriceInr: number;
  image: string;
  gallery: string[];
  highlights: string[];
  specifications: { label: string; value: string }[];
}

/**
 * Curated multi-angle gallery sets (4–5 distinct real photos per packaging option)
 * for Royalpods-style hover image swap & Flipkart-style detail gallery view.
 */
const GALLERY_BY_PRODUCT_ID: Record<string, string[]> = {
  'pack-50g-bottle': [
    '/images/package-50g-bottle.jpg',
    '/images/cardamom-8.5mm.jpg',
    '/images/cardamom-hero-1.jpg',
    '/images/origin-harvesting.jpg',
    '/images/origin-lab-test.png',
  ],
  'pack-100g-box': [
    '/images/package-100g-box.jpg',
    '/images/cardamom-8.0mm.jpg',
    '/images/cardamom-hero-1.jpg',
    '/images/cardamom-8.5mm.jpg',
    '/images/origin-lab-test.png',
  ],
  'pack-250g-pouch': [
    '/images/pouch-8.5mm-royal.jpg',
    '/images/cardamom-8.5mm.jpg',
    '/images/cardamom-8.0mm.jpg',
    '/images/cardamom-hero-1.jpg',
    '/images/origin-harvesting.jpg',
  ],
  'pack-500g-pouch': [
    '/images/pouch-8.0mm-imperial.jpg',
    '/images/cardamom-8.0mm.jpg',
    '/images/cardamom-8.5mm.jpg',
    '/images/origin-harvesting.jpg',
    '/images/origin-lab-test.png',
  ],
  'pack-1kg-pouch': [
    '/images/pouch-7.5mm-heritage.jpg',
    '/images/cardamom-hero-1.jpg',
    '/images/cardamom-8.0mm.jpg',
    '/images/cardamom-8.5mm.jpg',
    '/images/origin-lab-test.png',
  ],
};

const DEFAULT_FALLBACK_GALLERY = [
  '/images/cardamom-8.5mm.jpg',
  '/images/cardamom-8.0mm.jpg',
  '/images/cardamom-hero-1.jpg',
  '/images/origin-harvesting.jpg',
  '/images/origin-lab-test.png',
];

export function getProductGallery(
  productId: string,
  primaryImage: string,
  customGallery?: string[]
): string[] {
  const cleanedCustom = Array.isArray(customGallery)
    ? customGallery.map((url) => url?.trim()).filter((url): url is string => Boolean(url))
    : [];

  if (cleanedCustom.length > 0) {
    return [primaryImage, ...cleanedCustom.filter((img) => img !== primaryImage)];
  }

  const curated = GALLERY_BY_PRODUCT_ID[productId];
  const base = curated ? [...curated] : [...DEFAULT_FALLBACK_GALLERY];
  const deduped = [primaryImage, ...base.filter((img) => img !== primaryImage)];
  // Ensure at least 4 distinct images
  for (const img of DEFAULT_FALLBACK_GALLERY) {
    if (deduped.length >= 5) break;
    if (!deduped.includes(img)) deduped.push(img);
  }
  return deduped;
}

export function getHoverPreviewImage(
  productId: string,
  primaryImage: string,
  customGallery?: string[]
): string {
  const gallery = getProductGallery(productId, primaryImage, customGallery);
  return gallery[1] || gallery[0] || primaryImage;
}

export function buildDefaultSpecifications(opts: {
  weight: string;
  packagingFormat: string;
  sealing: string;
  shelfLife: string;
  grade?: string;
  origin?: string;
  moisture?: string;
  essentialOil?: string;
}): { label: string; value: string }[] {
  return [
    { label: 'Brand', value: 'Cardanova Spices' },
    { label: 'Product Type', value: 'Whole Green Cardamom (Elaichi)' },
    { label: 'Net Weight', value: opts.weight },
    { label: 'Origin', value: opts.origin || 'Idukki, Kerala, India (Single-Origin)' },
    { label: 'Grade / Selection', value: opts.grade || 'Estate Reserve — Flue-Cured Whole Pods' },
    { label: 'Packaging Format', value: opts.packagingFormat },
    { label: 'Sealing Mechanism', value: opts.sealing },
    { label: 'Moisture Target', value: opts.moisture || '≤ 9.5% (Lot-tested at origin)' },
    { label: 'Aroma & Volatile Oils', value: opts.essentialOil || 'Naturally rich in 1,8-cineole & essential oils' },
    { label: 'Shelf Life', value: opts.shelfLife },
    { label: 'Storage Advice', value: 'Store in a cool, dry place away from direct sunlight' },
    { label: 'Country of Origin', value: 'India' },
  ];
}
