import { useEffect, useState } from 'react';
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
import { domesticService, STORE_CONFIG_EVENT } from '../services/domesticService';
import {
  shopCategoriesService,
  SHOP_CATEGORIES_EVENT,
  ShopCategoriesConfig,
  ShopCategoryCard,
} from '../services/shopCategoriesService';

interface ShopByCategoryProps {
  onNavigateToPackets: () => void;
  onNavigateToGifting: () => void;
  onNavigateToProducts: () => void;
  onOpenQuoteModal: (grade?: string, pricePerKg?: number, country?: string) => void;
}

const BADGE_STYLES: Record<ShopCategoryCard['badgeTone'], string> = {
  live: 'bg-[#112D15] text-[#FAF8F5]',
  gold: 'bg-[#C5A046] text-[#071309]',
  soon: 'bg-[#FFF5E0] text-[#7A5410] border border-[#C5A046]/45',
  b2b: 'bg-white/95 text-[#112D15] border border-stone-200',
};

const ICON_MAP: Record<ShopCategoryCard['target'], React.ReactNode> = {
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
  const [config, setConfig] = useState<ShopCategoriesConfig>(() =>
    shopCategoriesService.getConfig()
  );
  const [storeConfig, setStoreConfig] = useState(() =>
    domesticService.getStoreConfig()
  );

  useEffect(() => {
    const handleCategoriesUpdate = () => setConfig(shopCategoriesService.getConfig());
    const handleStoreUpdate = () => setStoreConfig(domesticService.getStoreConfig());
    window.addEventListener(SHOP_CATEGORIES_EVENT, handleCategoriesUpdate);
    window.addEventListener(STORE_CONFIG_EVENT, handleStoreUpdate);
    return () => {
      window.removeEventListener(SHOP_CATEGORIES_EVENT, handleCategoriesUpdate);
      window.removeEventListener(STORE_CONFIG_EVENT, handleStoreUpdate);
    };
  }, []);

  const handleCardClick = (target: ShopCategoryCard['target']) => {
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
              Free Pan-India Shipping above ₹{storeConfig.freeShippingAboveInr.toLocaleString('en-IN')}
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
              {config.eyebrow}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#112D15] tracking-tight leading-tight">
              {config.heading}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-stone-600 font-light max-w-2xl">
              {config.subheading}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleCardClick('packets')}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#112D15] hover:text-[#8B712A] border-b border-[#C5A046]/60 hover:border-[#8B712A] pb-0.5 transition-colors cursor-pointer shrink-0"
          >
            <span>{config.ctaLinkLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4-Column Service Category Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {config.items.map((cat, idx) => (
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
