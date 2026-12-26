import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Truck,
  ShieldCheck,
  Sparkles,
  Plus,
  Minus,
  ChevronDown,
  Clock,
  ShoppingBag,
  MapPin,
  Play,
} from 'lucide-react';
import {
  SLEEVE_THEMES,
  GiftHamperConfig,
  GIFT_HAMPER_EVENT,
  giftHamperService,
  getTierDiscountPercent,
  getTierLabel,
} from '../services/giftHamperService';
import { GiftHamperSizeOption } from '../types/giftHamper';
import { DomesticOrderItem } from '../types/domestic';
import { domesticService, STORE_CONFIG_EVENT } from '../services/domesticService';

interface GiftHamperSectionProps {
  onAddToCart?: (item: DomesticOrderItem) => void;
  onBuyNow?: (item: DomesticOrderItem) => void;
  onOpenQuoteModal?: (grade?: string, pricePerKg?: number, country?: string) => void;
  standalone?: boolean;
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function GiftHamperSection({
  onAddToCart,
  onBuyNow,
  onOpenQuoteModal,
  standalone = false,
}: GiftHamperSectionProps) {
  const [config, setConfig] = useState<GiftHamperConfig>(() =>
    giftHamperService.getConfig()
  );
  const [storeConfig, setStoreConfig] = useState(() =>
    domesticService.getStoreConfig()
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSizeId, setSelectedSizeId] = useState<string>(() => {
    const initial = giftHamperService.getConfig();
    return initial.sizes[1]?.id || initial.sizes[0]?.id || 'hamper-400g';
  });
  const [quantity, setQuantity] = useState<number>(1);
  const [isCustomQty, setIsCustomQty] = useState<boolean>(false);
  const [customQtyInput, setCustomQtyInput] = useState<string>('15');

  // Optional sleeve personalization collapsed cleanly (no multi-step wizard!)
  const [showPersonalize, setShowPersonalize] = useState(false);
  const [occasion, setOccasion] = useState(() => config.occasionPresets[0]?.label || 'Happy Diwali');
  const [subGreeting, setSubGreeting] = useState(() => config.occasionPresets[0]?.sub || 'Festival of Lights');
  const [recipientName, setRecipientName] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [selectedTheme, setSelectedTheme] = useState(SLEEVE_THEMES[0]);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  useEffect(() => {
    const handleGiftUpdate = () => setConfig(giftHamperService.getConfig());
    const handleStoreUpdate = () => setStoreConfig(domesticService.getStoreConfig());
    window.addEventListener(GIFT_HAMPER_EVENT, handleGiftUpdate);
    window.addEventListener(STORE_CONFIG_EVENT, handleStoreUpdate);
    return () => {
      window.removeEventListener(GIFT_HAMPER_EVENT, handleGiftUpdate);
      window.removeEventListener(STORE_CONFIG_EVENT, handleStoreUpdate);
    };
  }, []);

  const selectedSize: GiftHamperSizeOption =
    config.sizes.find((s) => s.id === selectedSizeId) ||
    config.sizes[1] ||
    config.sizes[0];
  const setSelectedSize = (opt: GiftHamperSizeOption) => setSelectedSizeId(opt.id);

  const safeQty = Math.max(1, Math.min(1000, quantity || 1));
  const tierDiscountPercent = getTierDiscountPercent(safeQty, config.quantityTiers);
  const tierLabel = getTierLabel(safeQty, config.quantityTiers);
  const discountedUnitPrice = Math.round(
    selectedSize.priceInr * (1 - tierDiscountPercent / 100)
  );
  const orderTotal = discountedUnitPrice * safeQty;
  const mrpTotal = selectedSize.originalPriceInr * safeQty;
  const totalSavings = mrpTotal - orderTotal;

  const now = new Date();
  const addDays = (n: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + n);
    return d;
  };
  const orderedDate = formatShortDate(now);
  const dispatchRange = `${formatShortDate(now)} – ${formatShortDate(addDays(1))}`;
  const deliveryRange = `${formatShortDate(addDays(storeConfig.deliveryMinDays || 3))} – ${formatShortDate(addDays(storeConfig.deliveryMaxDays || 5))}`;

  const handleSelectPresetTier = (pieces: number) => {
    setIsCustomQty(false);
    setQuantity(pieces);
    setCustomQtyInput(String(pieces));
  };

  const handleCustomQtyChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '');
    setCustomQtyInput(digitsOnly);
    setIsCustomQty(true);
    if (digitsOnly) {
      const parsed = parseInt(digitsOnly, 10);
      if (Number.isFinite(parsed) && parsed >= 1) {
        setQuantity(Math.min(1000, parsed));
      }
    }
  };

  const handleStepQty = (delta: number) => {
    const next = Math.max(1, Math.min(1000, safeQty + delta));
    setQuantity(next);
    setCustomQtyInput(String(next));
    setIsCustomQty(!config.quantityTiers.some((t) => t.pieces === next));
  };

  const primaryHamperImage = config.gallery[0] || '/images/cardanova-gift-hamper-4spices.jpg';

  const mediaItems = useMemo(() => {
    const images = config.gallery
      .filter(Boolean)
      .slice(0, config.videoUrl?.trim() ? 5 : 6)
      .map((url) => ({ type: 'image' as const, url, poster: undefined as string | undefined }));

    const trimmedVideo = config.videoUrl?.trim();
    if (trimmedVideo) {
      const videoItem = {
        type: 'video' as const,
        url: trimmedVideo,
        poster: config.videoPosterUrl?.trim() || images[0]?.url || primaryHamperImage,
      };
      const firstImage = images[0];
      return [
        ...(firstImage ? [firstImage] : []),
        videoItem,
        ...images.slice(1),
      ].slice(0, 6);
    }
    return images.slice(0, 6);
  }, [config.gallery, config.videoUrl, config.videoPosterUrl, primaryHamperImage]);

  const activeMedia = mediaItems[activeImageIdx] || mediaItems[0];

  const createOrderItem = (): DomesticOrderItem => ({
    productId: `gift-hamper-4spices-${selectedSize.id}`,
    productName: `4-in-1 Kerala Spice Gift Hamper (${selectedSize.title})`,
    gradeBadge: `${tierLabel}${tierDiscountPercent > 0 ? ` • ${tierDiscountPercent}% Off` : ''}`,
    weight: selectedSize.weight,
    quantity: safeQty,
    unitPriceInr: discountedUnitPrice,
    totalPriceInr: orderTotal,
    image: primaryHamperImage,
    customLabel: showPersonalize
      ? {
          occasion: `${occasion}${subGreeting ? ` • ${subGreeting}` : ''}`.trim(),
          recipientName: recipientName.trim(),
          customMessage: customMessage.trim(),
        }
      : undefined,
  });

  const handleAddToCart = () => {
    const item = createOrderItem();
    if (onAddToCart) {
      onAddToCart(item);
      setAddedToast(
        `Added ${safeQty} ${safeQty === 1 ? 'pc' : 'pcs'} to Cart · ₹${item.totalPriceInr.toLocaleString('en-IN')}`
      );
      setTimeout(() => setAddedToast(null), 3200);
    }
  };

  const handleBuyNow = () => {
    const item = createOrderItem();
    if (onBuyNow) onBuyNow(item);
  };

  const handleOpenBulkInquiry = () => {
    if (onOpenQuoteModal) {
      onOpenQuoteModal(
        `Custom 4-in-1 Spice Gift Hampers — ${safeQty} pcs (${selectedSize.title})`,
        undefined,
        'India'
      );
    }
  };

  return (
    <section
      id="gifting"
      className={`bg-white text-[#1D1D1F] ${standalone ? 'pt-28 pb-20' : 'py-14 sm:py-20'}`}
    >
      {/* Toast */}
      <AnimatePresence>
        {addedToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-24 left-1/2 z-[800] bg-[#112D15] text-white px-5 py-3 rounded-full shadow-xl flex items-center gap-2.5 text-xs sm:text-sm font-medium"
          >
            <Check className="w-4 h-4 text-[#E2BF63]" />
            <span>{addedToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Clean Royalpods-Style Single Product View (NO numbered steps!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* ── LEFT: Clean Product Photo + Bottom Thumbnails ── */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
            <div
              className={`relative w-full overflow-hidden rounded-3xl ${
                activeMedia?.type === 'video'
                  ? 'aspect-[9/16] max-w-[360px] mx-auto bg-black'
                  : 'aspect-square bg-[#F5F5F7]'
              }`}
            >
              {activeMedia?.type === 'video' ? (
                <video
                  key={activeMedia.url}
                  src={activeMedia.url}
                  poster={activeMedia.poster}
                  controls
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover object-center bg-black"
                />
              ) : (
                <img
                  src={activeMedia?.url || primaryHamperImage}
                  alt="4-in-1 Kerala Spice Gift Hamper"
                  className="w-full h-full object-cover object-center transition-all duration-300"
                />
              )}
            </div>

            <div className="grid grid-cols-6 gap-2 sm:gap-2.5 items-start">
              {mediaItems.map((item, idx) => {
                const isVideo = item.type === 'video';
                const isActive = activeImageIdx === idx;
                return (
                  <div key={`${item.type}-${item.url}-${idx}`} className="flex flex-col items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      onMouseEnter={isVideo ? undefined : () => setActiveImageIdx(idx)}
                      className={`relative w-full aspect-square rounded-xl overflow-hidden bg-[#F5F5F7] transition-all cursor-pointer ${
                        isActive
                          ? 'ring-2 ring-[#112D15] ring-offset-2 opacity-100'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                      aria-label={isVideo ? 'Play hamper product video' : `Preview hamper image ${idx + 1}`}
                    >
                      <img
                        src={isVideo ? (item.poster || primaryHamperImage) : item.url}
                        alt={isVideo ? 'Gift hamper video preview' : `Gift hamper view ${idx + 1}`}
                        className={`w-full h-full object-cover ${isVideo ? 'brightness-75' : ''}`}
                      />
                      {isVideo && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 text-[#112D15] flex items-center justify-center shadow-md">
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          </span>
                        </span>
                      )}
                    </button>
                    {isVideo && (
                      <span className="text-[9px] font-semibold tracking-wider uppercase text-stone-500">
                        Video
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── RIGHT: Flat, Direct Royalpods-Inspired Product Panel ── */}
          <div className="lg:col-span-6 space-y-6">
            {/* Header & Price */}
            <div className="pb-6 border-b border-stone-200/80">
              <p className="text-xs font-medium text-[#8B712A] tracking-wide mb-2">
                Cardanova Gifting · 4 Single-Origin Kerala Spices
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#112D15] tracking-tight leading-tight">
                4-in-1 Luxury Spice Gift Hamper
              </h2>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                Handpicked Cinnamon, Tellicherry Black Pepper, Whole Cloves &amp; Extra Bold Green Cardamom in an airtight presentation box — ideal for personal, festive, wedding &amp; corporate gifting.
              </p>

              <div className="mt-5 flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-semibold text-[#1D1D1F] tabular-nums tracking-tight">
                  ₹{orderTotal.toLocaleString('en-IN')}
                </span>
                <span className="text-base text-stone-400 line-through tabular-nums">
                  ₹{mrpTotal.toLocaleString('en-IN')}
                </span>
                {tierDiscountPercent > 0 && (
                  <span className="text-xs font-medium text-emerald-700">
                    {tierDiscountPercent}% bundle discount applied
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-400 mt-1 tabular-nums">
                ₹{discountedUnitPrice.toLocaleString('en-IN')} / pc · Total savings ₹
                {totalSavings.toLocaleString('en-IN')} · Inclusive of all taxes
              </p>
            </div>

            {/* Inline Box Size Selector */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#1D1D1F]">
                Box Size{' '}
                <span className="text-stone-400 font-normal">
                  · {selectedSize.weight}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {config.sizes.map((sizeOpt) => {
                  const active = selectedSize.id === sizeOpt.id;
                  return (
                    <button
                      key={sizeOpt.id}
                      type="button"
                      onClick={() => setSelectedSize(sizeOpt)}
                      className={`rounded-full px-4 py-2 text-xs font-medium border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#112D15] text-white border-[#112D15]'
                          : 'bg-white text-stone-700 border-stone-300 hover:border-[#112D15]'
                      }`}
                    >
                      {sizeOpt.totalWeightGrams}g · ₹
                      {sizeOpt.priceInr.toLocaleString('en-IN')}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inline Quantity / Piece Tier Selector + Custom Input */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1D1D1F]">
                  Quantity (Pieces)
                </span>
                <span className="text-[11px] text-stone-500">{tierLabel}</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {config.quantityTiers.map((tier) => {
                  const active = !isCustomQty && safeQty === tier.pieces;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => handleSelectPresetTier(tier.pieces)}
                      className={`rounded-full px-3.5 py-2 text-xs font-medium border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#112D15] text-white border-[#112D15]'
                          : 'bg-white text-stone-700 border-stone-300 hover:border-[#112D15]'
                      }`}
                    >
                      {tier.label}
                      {tier.discountPercent > 0 && (
                        <span
                          className={`ml-1.5 text-[10px] ${
                            active ? 'text-[#E2BF63]' : 'text-emerald-700'
                          }`}
                        >
                          -{tier.discountPercent}%
                        </span>
                      )}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setIsCustomQty(true);
                    const parsed = parseInt(customQtyInput, 10);
                    setQuantity(
                      Number.isFinite(parsed) && parsed >= 1 ? Math.min(1000, parsed) : 15
                    );
                  }}
                  className={`rounded-full px-3.5 py-2 text-xs font-medium border transition-all cursor-pointer ${
                    isCustomQty
                      ? 'bg-[#112D15] text-white border-[#112D15]'
                      : 'bg-white text-stone-700 border-dashed border-stone-400 hover:border-[#112D15]'
                  }`}
                >
                  Custom
                </button>
              </div>

              {/* Clean inline custom piece count control */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="inline-flex items-center rounded-full border border-stone-300 bg-white px-1 h-11">
                  <button
                    type="button"
                    onClick={() => handleStepQty(-1)}
                    aria-label="Decrease pieces"
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-stone-100 text-[#1D1D1F] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    aria-label="Enter number of pieces"
                    value={isCustomQty ? customQtyInput : String(safeQty)}
                    onFocus={() => setIsCustomQty(true)}
                    onChange={(e) => handleCustomQtyChange(e.target.value)}
                    className="w-16 text-center text-sm font-semibold tabular-nums text-[#1D1D1F] focus:outline-none bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => handleStepQty(1)}
                    aria-label="Increase pieces"
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-stone-100 text-[#1D1D1F] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="text-xs text-stone-500">
                  Enter any piece count (1 – 1,000). Volume discounts apply automatically.
                </span>
              </div>
            </div>

            {/* Optional Collapsible Gift Sleeve Personalization (keeps default view clean!) */}
            <div className="border-y border-stone-200/80 py-3.5">
              <button
                type="button"
                onClick={() => setShowPersonalize((v) => !v)}
                className="w-full flex items-center justify-between text-left text-sm font-medium text-[#1D1D1F] hover:text-[#112D15] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#8B712A]" />
                  <span>Add free personalized gift sleeve message (optional)</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-stone-500 transition-transform ${
                    showPersonalize ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {showPersonalize && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4 space-y-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {config.occasionPresets.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              setOccasion(preset.label);
                              setSubGreeting(preset.sub);
                            }}
                            className={`rounded-full px-3 py-1 text-[11px] font-medium border cursor-pointer transition-colors ${
                              occasion === preset.label
                                ? 'bg-[#112D15] text-white border-[#112D15]'
                                : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={occasion}
                          onChange={(e) => setOccasion(e.target.value)}
                          placeholder="Occasion (e.g. Happy Diwali)"
                          className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#112D15]"
                        />
                        <input
                          type="text"
                          value={recipientName}
                          onChange={(e) => setRecipientName(e.target.value)}
                          placeholder="To / Family or Company Name"
                          className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#112D15]"
                        />
                      </div>

                      <input
                        type="text"
                        value={customMessage}
                        onChange={(e) => setCustomMessage(e.target.value)}
                        placeholder="Short greeting message (optional)"
                        className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#112D15]"
                      />

                      <div className="flex flex-wrap items-center gap-2">
                        {SLEEVE_THEMES.map((theme) => (
                          <button
                            key={theme.id}
                            type="button"
                            onClick={() => setSelectedTheme(theme)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] border cursor-pointer ${
                              selectedTheme.id === theme.id
                                ? 'border-[#112D15] font-semibold text-[#112D15]'
                                : 'border-stone-200 text-stone-500'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full"
                              style={{ background: theme.bandGradient }}
                            />
                            {theme.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Clean Purchase CTAs */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full h-12 rounded-full border border-[#112D15] bg-white hover:bg-[#F5F5F7] text-[#112D15] text-sm font-medium transition-colors cursor-pointer"
              >
                Add {safeQty} {safeQty === 1 ? 'pc' : 'pcs'} to Cart · ₹
                {orderTotal.toLocaleString('en-IN')}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full h-12 rounded-full bg-[#112D15] hover:bg-[#1B4221] text-white text-sm font-medium tracking-wide transition-colors cursor-pointer"
              >
                Buy Now
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 pt-1">
                <span>Need corporate logo boxes or 50+ units?</span>
                <button
                  type="button"
                  onClick={handleOpenBulkInquiry}
                  className="font-medium text-[#112D15] hover:text-[#8B712A] underline underline-offset-4 cursor-pointer"
                >
                  Request corporate quote
                </button>
              </div>
            </div>

            {/* Clean Delivery & Trust Strip */}
            <div className="pt-5 border-t border-stone-200/80 space-y-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="space-y-1">
                  <Truck className="w-4 h-4 mx-auto text-[#112D15]" />
                  <p className="text-xs font-medium text-[#1D1D1F]">Free Shipping</p>
                  <p className="text-[11px] text-stone-400">
                    Above ₹{storeConfig.freeShippingAboveInr.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="space-y-1">
                  <ShieldCheck className="w-4 h-4 mx-auto text-[#112D15]" />
                  <p className="text-xs font-medium text-[#1D1D1F]">Airtight Box</p>
                  <p className="text-[11px] text-stone-400">4 whole spices</p>
                </div>
                <div className="space-y-1">
                  <Sparkles className="w-4 h-4 mx-auto text-[#112D15]" />
                  <p className="text-xs font-medium text-[#1D1D1F]">Free Sleeve</p>
                  <p className="text-[11px] text-stone-400">Printed on request</p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs text-stone-600">
                  <Clock className="w-3.5 h-3.5 text-[#112D15] shrink-0" />
                  <span>
                    Estimated delivery{' '}
                    <strong className="text-[#1D1D1F]">{deliveryRange}</strong> across India
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-col items-start gap-1">
                    <ShoppingBag className="w-3.5 h-3.5 text-[#112D15]" />
                    <span className="font-semibold text-[#1D1D1F]">Ordered</span>
                    <span className="text-stone-500">{orderedDate}</span>
                  </div>
                  <div className="flex-1 h-[1.5px] bg-stone-300 -mt-5" />
                  <div className="flex flex-col items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-[#112D15]" />
                    <span className="font-semibold text-[#1D1D1F]">Packed</span>
                    <span className="text-stone-500">{dispatchRange}</span>
                  </div>
                  <div className="flex-1 h-[1.5px] bg-stone-300 -mt-5" />
                  <div className="flex flex-col items-end gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#112D15]" />
                    <span className="font-semibold text-[#1D1D1F]">Delivered</span>
                    <span className="text-stone-500">{deliveryRange}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Minimal "What's Inside" Row */}
        <div className="mt-20 pt-14 border-t border-stone-200/80">
          <h3 className="font-sans text-xl sm:text-2xl font-semibold tracking-[-0.02em] mb-8">
            <span className="text-[#112D15]">What&apos;s inside.</span>{' '}
            <span className="text-stone-500 font-medium">Four Kerala originals.</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {config.spices.map((spice) => (
              <div
                key={spice.id}
                className="rounded-2xl bg-[#F5F5F7] p-5 space-y-2"
              >
                <div className="flex items-center justify-between text-[11px] text-stone-500">
                  <span>{spice.origin}</span>
                  {spice.malayalamName && (
                    <span className="font-serif text-stone-400">
                      {spice.malayalamName}
                    </span>
                  )}
                </div>
                <h4 className="text-base font-semibold text-[#112D15]">
                  {spice.name}
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {spice.notes}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
