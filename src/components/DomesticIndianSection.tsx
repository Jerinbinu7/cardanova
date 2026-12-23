import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { domesticService, STORE_CONFIG_EVENT } from '../services/domesticService';
import { PackagingOption, DomesticOrderItem } from '../types/domestic';
import {
  ProductDetailData,
  getProductGallery,
  getHoverPreviewImage,
  buildDefaultSpecifications,
} from '../utils/productGallery';

interface DomesticIndianSectionProps {
  onOpenQuoteModal: (grade?: string, pricePerKg?: number, country?: string) => void;
  onOpenDomesticBulkModal?: (grade?: string) => void;
  onNavigateToPackets: () => void;
  onSelectProduct?: (product: ProductDetailData) => void;
  onAddToCart?: (item: DomesticOrderItem) => void;
  onBuyNow?: (item: DomesticOrderItem) => void;
}

function getCleanPackageTitle(pack: PackagingOption): string {
  return pack.title;
}

export default function DomesticIndianSection({
  onNavigateToPackets,
  onSelectProduct,
}: DomesticIndianSectionProps) {
  const [packagingOptions, setPackagingOptions] = useState<PackagingOption[]>(() =>
    domesticService.getPackagingOptions()
  );
  const [storeConfig, setStoreConfig] = useState(() =>
    domesticService.getStoreConfig()
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeSlideByCard, setActiveSlideByCard] = useState<Record<string, number>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    const handleUpdate = () => {
      setPackagingOptions(domesticService.getPackagingOptions());
    };
    const handleStoreUpdate = () => {
      setStoreConfig(domesticService.getStoreConfig());
    };
    window.addEventListener('cardanova_retail_products_updated', handleUpdate);
    window.addEventListener(STORE_CONFIG_EVENT, handleStoreUpdate);
    return () => {
      window.removeEventListener('cardanova_retail_products_updated', handleUpdate);
      window.removeEventListener(STORE_CONFIG_EVENT, handleStoreUpdate);
    };
  }, []);

  const updateScrollButtons = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [packagingOptions.length]);

  const scrollShelf = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.72);
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const toDetailData = (pack: PackagingOption): ProductDetailData => ({
    id: pack.id,
    title: getCleanPackageTitle(pack),
    subtitle: pack.subtitle,
    packagingType: pack.packagingType,
    weight: pack.weight,
    gradeBadge: pack.badge || 'Nature’s Finest',
    description: pack.description,
    idealFor: pack.idealFor,
    priceInr: pack.priceInr,
    originalPriceInr: pack.originalPriceInr,
    image: pack.image,
    gallery: getProductGallery(pack.id, pack.image, pack.gallery),
    highlights:
      pack.highlights && pack.highlights.length > 0
        ? pack.highlights
        : [
            'Single-Origin Idukki, Kerala',
            'Flue-Cured Whole Green Pods',
            'Aroma-Lock Preservation Seal',
            pack.packagingType,
          ],
    specifications: buildDefaultSpecifications({
      weight: pack.weight,
      packagingFormat: pack.specs.format,
      sealing: pack.specs.sealing,
      shelfLife: pack.specs.shelfLife,
    }),
  });

  return (
    <section
      id="domestic-india"
      className="relative bg-[#F5F5F7] text-[#1D1D1F] py-16 sm:py-24 overflow-hidden scroll-mt-20"
    >
      {/* Apple-Style Minimal Heading */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10 mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <h2 className="font-sans text-2xl sm:text-3xl lg:text-[2.1rem] font-semibold tracking-[-0.025em] leading-tight">
          <span className="text-[#112D15]">All packages.</span>{' '}
          <span className="text-stone-500 font-medium">Take your pick.</span>
        </h2>

        <button
          type="button"
          onClick={onNavigateToPackets}
          className="self-start sm:self-auto text-sm font-medium text-[#112D15] hover:text-[#8B712A] transition-colors cursor-pointer whitespace-nowrap"
        >
          View all in Shop &rsaquo;
        </button>
      </div>

      {/* Full-Bleed Horizontal Packaging Showcase Shelf (Apple Store inspired) */}
      <div className="relative w-full">
        {/* Soft Left Edge Fade (shown only when scrolled) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-[#F5F5F7] via-[#F5F5F7]/70 to-transparent transition-opacity duration-300 ${
            canScrollLeft ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {/* Soft Right Edge Fade (shown only when more cards exist) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-[#F5F5F7] via-[#F5F5F7]/70 to-transparent transition-opacity duration-300 ${
            canScrollRight ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div
          ref={scrollRef}
          onScroll={updateScrollButtons}
          style={{
            paddingLeft: 'max(1.25rem, calc((100vw - 80rem) / 2 + 2.5rem))',
            paddingRight: 'max(1.25rem, calc((100vw - 80rem) / 2 + 2.5rem))',
          }}
          className="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-5 pt-1"
        >
          {packagingOptions.map((pack) => {
            const gallery = getProductGallery(pack.id, pack.image, pack.gallery);
            const hoverImg = getHoverPreviewImage(pack.id, pack.image, pack.gallery);
            const manualDotIdx = activeSlideByCard[pack.id];
            const displayImg =
              manualDotIdx !== undefined
                ? gallery[manualDotIdx] || pack.image
                : hoveredId === pack.id
                ? hoverImg
                : pack.image;
            const activeDot = manualDotIdx !== undefined ? manualDotIdx : hoveredId === pack.id ? 1 : 0;

            return (
              <article
                key={pack.id}
                onMouseEnter={() => setHoveredId(pack.id)}
                onMouseLeave={() => {
                  setHoveredId(null);
                  setActiveSlideByCard((prev) => {
                    if (!(pack.id in prev)) return prev;
                    const next = { ...prev };
                    delete next[pack.id];
                    return next;
                  });
                }}
                onClick={() => onSelectProduct?.(toDetailData(pack))}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProduct?.(toDetailData(pack));
                  }
                }}
                aria-label={`View ${getCleanPackageTitle(pack)}`}
                className="group snap-start shrink-0 w-[82vw] sm:w-[340px] lg:w-[376px] h-[440px] sm:h-[470px] bg-white rounded-[28px] p-7 flex flex-col justify-between shadow-[0_2px_16px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_40px_rgba(17,45,21,0.1)] transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#112D15]"
              >
                {/* Top Minimal Title */}
                <div className="min-h-[54px]">
                  <h3 className="font-sans text-[22px] sm:text-[24px] font-semibold text-[#1D1D1F] tracking-[-0.02em] leading-snug">
                    {getCleanPackageTitle(pack)}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1 font-normal line-clamp-1">
                    {pack.subtitle}
                  </p>
                </div>

                {/* Centered Clean Product Photo + Subtle Hover Pill */}
                <div className="relative flex-1 my-4 flex items-center justify-center overflow-hidden rounded-2xl bg-[#FAF9F7]">
                  <img
                    src={displayImg}
                    alt={getCleanPackageTitle(pack)}
                    className="w-full h-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-[1.03]"
                    loading="lazy"
                  />

                  <span
                    className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#1D1D1F]/70 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-medium text-white opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 whitespace-nowrap"
                  >
                    Take a closer look
                  </span>
                </div>

                {/* Minimal Dot Indicators + Bottom Price & Single Action Pill */}
                <div className="space-y-4">
                  {/* Interactive Dot Preview Switcher */}
                  <div
                    className="flex items-center justify-center gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {gallery.slice(0, 4).map((_, dotIdx) => {
                      const isDotActive = activeDot === dotIdx;
                      return (
                        <button
                          key={dotIdx}
                          type="button"
                          onClick={() =>
                            setActiveSlideByCard((prev) => ({
                              ...prev,
                              [pack.id]: dotIdx,
                            }))
                          }
                          aria-label={`Preview photo ${dotIdx + 1} for ${getCleanPackageTitle(pack)}`}
                          className={`rounded-full transition-all duration-200 cursor-pointer ${
                            isDotActive
                              ? 'w-2 h-2 bg-[#112D15]'
                              : 'w-1.5 h-1.5 bg-stone-300 hover:bg-stone-500'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Clean Bottom Row: Minimal Price Info + Single Buy Pill */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="text-[12.5px] leading-snug text-[#1D1D1F]">
                      <span className="font-semibold">
                        ₹{pack.priceInr.toLocaleString('en-IN')}
                      </span>
                      <span className="text-stone-500">
                        {' '}
                        · {pack.weight}
                      </span>
                      <div className="text-[11px] text-stone-400">
                        Free delivery above ₹{storeConfig.freeShippingAboveInr.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <span className="shrink-0 inline-flex items-center justify-center rounded-full bg-[#112D15] group-hover:bg-[#1E4724] text-white px-5 py-2 text-xs font-medium tracking-wide transition-colors">
                      Buy
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Sleek Circular Scroll Controls (Bottom Right — aligned with heading container) */}
        <div className="mx-auto max-w-7xl flex items-center justify-end gap-2.5 px-5 sm:px-8 lg:px-10 mt-2">
          <button
            type="button"
            onClick={() => scrollShelf('left')}
            disabled={!canScrollLeft}
            aria-label="Scroll previous packages"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1D1D1F] shadow-sm border border-stone-200/80 hover:bg-stone-100 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollShelf('right')}
            disabled={!canScrollRight}
            aria-label="Scroll next packages"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1D1D1F] shadow-sm border border-stone-200/80 hover:bg-stone-100 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
