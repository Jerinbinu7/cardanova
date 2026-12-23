import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Truck,
  ShieldCheck,
  Smartphone,
  Clock,
  ShoppingBag,
  MapPin,
} from 'lucide-react';
import {
  ProductDetailData,
  getProductGallery,
  buildDefaultSpecifications,
} from '../utils/productGallery';
import { DomesticOrderItem, PackagingOption } from '../types/domestic';
import { domesticService, STORE_CONFIG_EVENT } from '../services/domesticService';

interface ProductDetailPageProps {
  product: ProductDetailData;
  onBack: () => void;
  onNavigateToShop: () => void;
  onSelectProduct: (product: ProductDetailData) => void;
  onAddToCart?: (item: DomesticOrderItem) => void;
  onBuyNow?: (item: DomesticOrderItem) => void;
}

function getCleanPackageTitle(pack: PackagingOption): string {
  return pack.title;
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function ProductDetailPage({
  product,
  onBack,
  onNavigateToShop,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: ProductDetailPageProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [allPacks, setAllPacks] = useState<PackagingOption[]>(() =>
    domesticService.getPackagingOptions()
  );
  const [storeConfig, setStoreConfig] = useState(() =>
    domesticService.getStoreConfig()
  );

  useEffect(() => {
    const handlePacks = () => setAllPacks(domesticService.getPackagingOptions());
    const handleStore = () => setStoreConfig(domesticService.getStoreConfig());
    window.addEventListener('cardanova_retail_products_updated', handlePacks);
    window.addEventListener(STORE_CONFIG_EVENT, handleStore);
    return () => {
      window.removeEventListener('cardanova_retail_products_updated', handlePacks);
      window.removeEventListener(STORE_CONFIG_EVENT, handleStore);
    };
  }, []);

  const otherPacks = useMemo(
    () => allPacks.filter((p) => p.id !== product.id).slice(0, 4),
    [allPacks, product.id]
  );

  useEffect(() => {
    setActiveImageIdx(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActiveImageIdx((i) => (i + 1) % product.gallery.length);
      }
      if (e.key === 'ArrowLeft') {
        setActiveImageIdx((i) => (i - 1 + product.gallery.length) % product.gallery.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product.gallery.length]);

  const deliveryEstimate = useMemo(() => {
    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setHours(storeConfig.dispatchCutoffHour || 17, 0, 0, 0);
    if (now >= cutoff) cutoff.setDate(cutoff.getDate() + 1);
    const diffMs = cutoff.getTime() - now.getTime();
    const hoursLeft = Math.floor(diffMs / (1000 * 60 * 60));
    const minsLeft = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    const addDays = (d: Date, n: number) => {
      const next = new Date(d);
      next.setDate(next.getDate() + n);
      return next;
    };

    const minD = storeConfig.deliveryMinDays || 3;
    const maxD = storeConfig.deliveryMaxDays || 5;

    return {
      hoursLeft,
      minsLeft,
      ordered: formatShortDate(now),
      packed: `${formatShortDate(now)} – ${formatShortDate(addDays(now, 1))}`,
      delivered: `${formatShortDate(addDays(now, minD))} – ${formatShortDate(addDays(now, maxD))}`,
    };
  }, [product.id, storeConfig.deliveryMinDays, storeConfig.deliveryMaxDays, storeConfig.dispatchCutoffHour]);

  const discountPercent = Math.round(
    ((product.originalPriceInr - product.priceInr) / product.originalPriceInr) * 100
  );
  const totalPrice = product.priceInr * quantity;
  const gallery = product.gallery;
  const currentImg = gallery[activeImageIdx] || product.image;

  const buildOrderItem = (): DomesticOrderItem => ({
    productId: product.id,
    productName: product.title,
    gradeBadge: product.gradeBadge || "Nature’s Finest",
    weight: product.weight,
    quantity,
    unitPriceInr: product.priceInr,
    totalPriceInr: totalPrice,
    image: product.image,
  });

  const handleSelectPack = (pack: PackagingOption) => {
    onSelectProduct({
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
  };

  return (
    <div className="min-h-screen bg-white text-[#1D1D1F]">
      {/* Subtle dark top spacer for the fixed transparent site header */}
      <div className="bg-[#071309] h-20 sm:h-22" />

      {/* Clean Minimal Breadcrumb Bar */}
      <div className="border-b border-stone-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-stone-600 hover:text-[#112D15] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-stone-400 truncate"
          >
            <button
              type="button"
              onClick={onBack}
              className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={onNavigateToShop}
              className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
            >
              Shop
            </button>
            <span>/</span>
            <span className="text-[#1D1D1F] font-medium truncate">
              {product.title}
            </span>
          </nav>
        </div>
      </div>

      {/* Main Seamless Two-Column Product Showcase */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* ── LEFT: Clean Borderless Gallery + Bottom Thumbnail Strip ── */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
            <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-[#F5F5F7] group">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImg}
                  src={currentImg}
                  alt={product.title}
                  initial={{ opacity: 0.45 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.45 }}
                  transition={{ duration: 0.2 }}
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </AnimatePresence>

              {/* Subtle Hover-Only Prev / Next Arrows */}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((i) => (i - 1 + gallery.length) % gallery.length)
                    }
                    aria-label="Previous photo"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 backdrop-blur-sm text-[#1D1D1F] shadow-sm opacity-0 group-hover:opacity-100 hover:bg-white transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImageIdx((i) => (i + 1) % gallery.length)}
                    aria-label="Next photo"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 backdrop-blur-sm text-[#1D1D1F] shadow-sm opacity-0 group-hover:opacity-100 hover:bg-white transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* Bottom Thumbnail Row */}
            <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
              {gallery.map((imgUrl, idx) => {
                const active = idx === activeImageIdx;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    onMouseEnter={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`relative aspect-square rounded-xl overflow-hidden bg-[#F5F5F7] transition-all cursor-pointer ${
                      active
                        ? 'ring-2 ring-[#112D15] ring-offset-2 opacity-100'
                        : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.title} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── RIGHT: Calm, Editorial Product Info Stack ── */}
          <div className="lg:col-span-6 space-y-7">
            {/* Title & Price */}
            <div className="pb-6 border-b border-stone-200/80">
              <p className="text-xs font-medium text-[#8B712A] tracking-wide mb-2">
                Single-Origin Idukki, Kerala · {product.packagingType}
              </p>

              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#112D15] tracking-tight leading-tight">
                {product.title}
              </h1>

              <p className="text-sm text-stone-500 mt-1.5 font-normal">
                {product.subtitle}
              </p>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-3xl font-semibold text-[#1D1D1F] tabular-nums tracking-tight">
                  ₹{product.priceInr.toLocaleString('en-IN')}
                </span>
                <span className="text-base text-stone-400 line-through tabular-nums">
                  ₹{product.originalPriceInr.toLocaleString('en-IN')}
                </span>
                {discountPercent > 0 && (
                  <span className="text-xs font-medium text-emerald-700">
                    Save {discountPercent}%
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-400 mt-1">
                Inclusive of all taxes · Free pan-India shipping on orders above ₹
                {storeConfig.freeShippingAboveInr.toLocaleString('en-IN')}
              </p>
            </div>

            {/* Description */}
            <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed">
              {product.description}
            </p>

            {/* Clean Inline Format / Size Switcher */}
            {allPacks.length > 0 && (
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#1D1D1F]">
                  Format & Weight{' '}
                  <span className="text-stone-400 font-normal">· {product.weight}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {allPacks.map((pack) => {
                    const isCurrent = pack.id === product.id;
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        onClick={() => handleSelectPack(pack)}
                        className={`rounded-full px-4 py-2 text-xs font-medium transition-all cursor-pointer border ${
                          isCurrent
                            ? 'bg-[#112D15] text-white border-[#112D15]'
                            : 'bg-white text-stone-700 border-stone-300 hover:border-[#112D15]'
                        }`}
                      >
                        {pack.weight}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & Primary Action Buttons */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                {/* Sleek Quantity Control */}
                <div className="inline-flex items-center rounded-full border border-stone-300 bg-white px-1 h-12 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-stone-100 text-[#1D1D1F] transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium tabular-nums text-[#1D1D1F]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-stone-100 text-[#1D1D1F] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToCart?.(buildOrderItem())}
                  className="flex-1 h-12 rounded-full border border-[#112D15] bg-white hover:bg-[#F5F5F7] text-[#112D15] text-sm font-medium transition-colors cursor-pointer"
                >
                  Add to Cart · ₹{totalPrice.toLocaleString('en-IN')}
                </button>
              </div>

              <button
                type="button"
                onClick={() => onBuyNow?.(buildOrderItem())}
                className="w-full h-12 rounded-full bg-[#112D15] hover:bg-[#1B4221] text-white text-sm font-medium tracking-wide transition-colors cursor-pointer shadow-xs"
              >
                Buy Now
              </button>

              <p className="text-[11px] text-stone-400 text-center pt-1">
                Direct UPI checkout supported · Google Pay · PhonePe · Paytm · BHIM
              </p>
            </div>

            {/* Quiet Trust Row & Minimal Delivery Timeline */}
            <div className="pt-6 border-t border-stone-200/80 space-y-5">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="space-y-1">
                  <Truck className="w-4 h-4 mx-auto text-[#112D15]" />
                  <p className="text-xs font-medium text-[#1D1D1F]">Pan-India Shipping</p>
                  <p className="text-[11px] text-stone-400">Free above ₹{storeConfig.freeShippingAboveInr.toLocaleString('en-IN')}</p>
                </div>
                <div className="space-y-1">
                  <Smartphone className="w-4 h-4 mx-auto text-[#112D15]" />
                  <p className="text-xs font-medium text-[#1D1D1F]">Direct UPI Pay</p>
                  <p className="text-[11px] text-stone-400">Secure & instant</p>
                </div>
                <div className="space-y-1">
                  <ShieldCheck className="w-4 h-4 mx-auto text-[#112D15]" />
                  <p className="text-xs font-medium text-[#1D1D1F]">Idukki Origin</p>
                  <p className="text-[11px] text-stone-400">Estate verified</p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F5F7] p-4 sm:p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs text-stone-600">
                  <Clock className="w-3.5 h-3.5 text-[#112D15] shrink-0" />
                  <span>
                    Order within{' '}
                    <strong className="text-[#1D1D1F]">
                      {deliveryEstimate.hoursLeft}h {deliveryEstimate.minsLeft}m
                    </strong>{' '}
                    for estimated delivery{' '}
                    <strong className="text-[#1D1D1F]">
                      {deliveryEstimate.delivered}
                    </strong>
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-col items-start gap-1">
                    <ShoppingBag className="w-4 h-4 text-[#112D15]" />
                    <span className="font-semibold text-[#1D1D1F]">Ordered</span>
                    <span className="text-stone-500">{deliveryEstimate.ordered}</span>
                  </div>
                  <div className="flex-1 h-[1.5px] bg-stone-300 -mt-5" />
                  <div className="flex flex-col items-center gap-1">
                    <Truck className="w-4 h-4 text-[#112D15]" />
                    <span className="font-semibold text-[#1D1D1F]">Dispatched</span>
                    <span className="text-stone-500">{deliveryEstimate.packed}</span>
                  </div>
                  <div className="flex-1 h-[1.5px] bg-stone-300 -mt-5" />
                  <div className="flex flex-col items-end gap-1">
                    <MapPin className="w-4 h-4 text-[#112D15]" />
                    <span className="font-semibold text-[#1D1D1F]">Delivered</span>
                    <span className="text-stone-500">{deliveryEstimate.delivered}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Hairline Specifications */}
            <div className="pt-6 border-t border-stone-200/80">
              <h2 className="text-sm font-semibold text-[#1D1D1F] mb-3">
                Specifications
              </h2>
              <dl className="divide-y divide-stone-100 text-[13px]">
                {product.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-5 gap-4 py-2.5"
                  >
                    <dt className="col-span-2 text-stone-500">{spec.label}</dt>
                    <dd className="col-span-3 text-[#1D1D1F]">{spec.value}</dd>
                  </div>
                ))}
              </dl>
              {product.idealFor && (
                <p className="mt-4 text-xs text-stone-500">
                  <strong className="text-[#1D1D1F]">Best suited for:</strong>{' '}
                  {product.idealFor}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Clean Other Packaging Formats */}
        {otherPacks.length > 0 && (
          <div className="mt-20 pt-14 border-t border-stone-200/80">
            <div className="flex items-end justify-between mb-8 gap-4">
              <h2 className="font-sans text-xl sm:text-2xl font-semibold tracking-[-0.02em]">
                <span className="text-[#112D15]">More packages.</span>{' '}
                <span className="text-stone-500 font-medium">Explore other sizes.</span>
              </h2>
              <button
                type="button"
                onClick={onNavigateToShop}
                className="text-xs sm:text-sm font-medium text-[#112D15] hover:text-[#8B712A] cursor-pointer shrink-0"
              >
                View all &rsaquo;
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {otherPacks.map((pack) => (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => handleSelectPack(pack)}
                  className="group text-left bg-[#F5F5F7] rounded-3xl p-4 sm:p-5 hover:bg-[#EFEFF2] transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-square w-full overflow-hidden rounded-2xl bg-white mb-4">
                    <img
                      src={pack.image}
                      alt={getCleanPackageTitle(pack)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-[#1D1D1F] leading-snug">
                    {getCleanPackageTitle(pack)}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    ₹{pack.priceInr.toLocaleString('en-IN')} · {pack.weight}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
