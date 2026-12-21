import { motion } from 'framer-motion';
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  Leaf,
  Package,
  Gift,
  Sparkles,
  Clock,
  Globe2,
} from 'lucide-react';
import { UPI_CONFIG } from '../services/domesticService';

interface ShopByCategoryProps {
  onNavigateToPackets: () => void;
  onNavigateToGifting: () => void;
  onNavigateToProducts: () => void;
  onOpenQuoteModal: (grade?: string, pricePerKg?: number, country?: string) => void;
}

interface CategoryItem {
  id: string;
  title: string;
  serviceTag: string;
  description: string;
  highlights: string[];
  badge: string;
  badgeTone: 'live' | 'gold' | 'soon' | 'b2b';
  ctaLabel: string;
  image: string;
  imageAlt: string;
  target: 'packets' | 'gifting' | 'whole-spices' | 'export';
}

const CATEGORY_ITEMS: CategoryItem[] = [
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
    imageAlt: 'Cardanova 4-in-1 Kerala spice gift hamper with cinnamon, pepper, cloves, and cardamom',
    target: 'gifting',
  },
  {
    id: 'whole-spices',
    title: 'Other Whole Spices',
    serviceTag: 'Kali Mirch · Dalchini · Laung',
    description:
      'Single-origin Malabar black pepper, Ceylon cinnamon & whole cloves are launching soon as standalone packs. Available today inside our Gift Hampers.',
    highlights: ['Individual Packs Soon', 'Inside Hampers'],
    badge: 'Coming Soon',
    badgeTone: 'soon',
    ctaLabel: 'Preview in Hampers',
    image: '/images/pepper-hero-2.jpg',
    imageAlt: 'Kerala Malabar bold black pepper and whole spices coming soon',
    target: 'whole-spices',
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
];

const BADGE_STYLES: Record<CategoryItem['badgeTone'], string> = {
  live: 'bg-[#112D15] text-[#FAF8F5]',
  gold: 'bg-[#C5A046] text-[#071309]',
  soon: 'bg-[#FFF5E0] text-[#7A5410] border border-[#C5A046]/45',
  b2b: 'bg-white/95 text-[#112D15] border border-stone-200',
};

const ICON_MAP: Record<CategoryItem['target'], React.ReactNode> = {
  packets: <Leaf className="w-3.5 h-3.5" />,
  gifting: <Gift className="w-3.5 h-3.5" />,
  'whole-spices': <Clock className="w-3.5 h-3.5" />,
  export: <Globe2 className="w-3.5 h-3.5" />,
};

export default function ShopByCategory({
  onNavigateToPackets,
  onNavigateToGifting,
  onNavigateToProducts,
}: ShopByCategoryProps) {
  const handleCardClick = (target: CategoryItem['target']) => {
    if (target === 'packets') {
      onNavigateToPackets();
    } else if (target === 'gifting' || target === 'whole-spices') {
      onNavigateToGifting();
    } else {
      onNavigateToProducts();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="shop-by-category"
      aria-label="Shop by Category — Our Services"
      className="relative bg-[#FAF8F5] text-[#112D15] pt-8 pb-12 sm:pt-12 sm:pb-16 border-b border-stone-200/80 scroll-mt-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* India-First Trust Strip */}
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-2 pb-7 mb-7 border-b border-stone-200/80 text-[11px] sm:text-xs font-medium text-stone-600">
          <div className="inline-flex items-center gap-2">
            <Truck className="w-3.5 h-3.5 text-[#8B712A] shrink-0" />
            <span>
              Free Pan-India Shipping above ₹{UPI_CONFIG.freeShippingAboveInr.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="inline-flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#8B712A] shrink-0" />
            <span>Direct UPI Checkout</span>
          </div>
          <div className="inline-flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#8B712A] shrink-0" />
            <span>100% Single-Origin Idukki, Kerala</span>
          </div>
          <div className="hidden md:inline-flex items-center gap-2">
            <Package className="w-3.5 h-3.5 text-[#8B712A] shrink-0" />
            <span>Retail Packs, Custom Gifts & Wholesale</span>
          </div>
        </div>

        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 sm:mb-9">
          <div>
            <span className="label-caps text-[#8B712A] block mb-1.5">
              Our Services · Choose Your Store
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#112D15] tracking-tight leading-tight">
              Shop by Category
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-stone-600 font-light max-w-2xl">
              Select the Cardanova service built for you — everyday Kerala cardamom packs, custom-quantity spice gift hampers, upcoming whole spices, or B2B wholesale & export.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleCardClick('packets')}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#112D15] hover:text-[#8B712A] border-b border-[#C5A046]/60 hover:border-[#8B712A] pb-0.5 transition-colors cursor-pointer shrink-0"
          >
            <span>Open Domestic Shop</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4-Column Service Category Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {CATEGORY_ITEMS.map((cat, idx) => (
            <motion.button
              key={cat.id}
              type="button"
              onClick={() => handleCardClick(cat.target)}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="group text-left bg-white rounded-2xl border border-stone-200/90 hover:border-[#C5A046] shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A046]"
            >
              {/* Image Container */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3EFE8] shrink-0">
                <img
                  src={cat.image}
                  alt={cat.imageAlt}
                  className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  loading="eager"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#071309]/45 via-transparent to-transparent pointer-events-none"
                  aria-hidden="true"
                />
                <span
                  className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide shadow-sm ${BADGE_STYLES[cat.badgeTone]}`}
                >
                  {cat.badgeTone === 'soon' && <Clock className="w-2.5 h-2.5" />}
                  {cat.badge}
                </span>
              </div>

              {/* Card Content */}
              <div className="p-4 flex flex-col flex-1">
                <p className="text-[10px] sm:text-[11px] font-semibold text-[#8B712A] tracking-wide leading-tight uppercase">
                  {cat.serviceTag}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#112D15] leading-snug group-hover:text-[#8B712A] transition-colors">
                  {cat.title}
                </h3>
                <p className="mt-1.5 text-xs text-stone-600 font-light leading-relaxed flex-1">
                  {cat.description}
                </p>

                {/* Quick Service Pills */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {cat.highlights.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-md bg-[#F7F3EA] border border-[#C5A046]/25 px-2 py-0.5 text-[10px] font-medium text-[#112D15]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                {/* Redirect CTA */}
                <div className="mt-3.5 pt-3 flex items-center justify-between text-xs font-semibold text-[#112D15] group-hover:text-[#8B712A] border-t border-stone-100">
                  <span className="inline-flex items-center gap-1.5">
                    {ICON_MAP[cat.target]}
                    <span>{cat.ctaLabel}</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
