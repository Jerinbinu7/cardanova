import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gift,
  Sparkles,
  Check,
  Truck,
  ShieldCheck,
  Plus,
  Minus,
  ShoppingCart,
  CreditCard,
  Edit3,
  Heart,
  MessageSquare,
  PackageCheck,
  Star,
  Layers,
} from 'lucide-react';
import {
  FOUR_MAIN_SPICES,
  GIFT_HAMPER_SIZES,
  OCCASION_PRESETS,
  SLEEVE_THEMES,
} from '../services/giftHamperService';
import { GiftHamperSizeOption } from '../types/giftHamper';
import { DomesticOrderItem } from '../types/domestic';
import { UPI_CONFIG } from '../services/domesticService';

interface GiftHamperSectionProps {
  onAddToCart?: (item: DomesticOrderItem) => void;
  onBuyNow?: (item: DomesticOrderItem) => void;
  onOpenQuoteModal?: (grade?: string, pricePerKg?: number, country?: string) => void;
  standalone?: boolean;
}

export default function GiftHamperSection({
  onAddToCart,
  onBuyNow,
  onOpenQuoteModal,
  standalone = false,
}: GiftHamperSectionProps) {
  // Selected Package Size
  const [selectedSize, setSelectedSize] = useState<GiftHamperSizeOption>(GIFT_HAMPER_SIZES[1]); // Default 400g (As Pictured)
  const [quantity, setQuantity] = useState(1);

  // Customization state
  const [occasion, setOccasion] = useState('Happy Diwali');
  const [subGreeting, setSubGreeting] = useState('Festival of Lights');
  const [recipientName, setRecipientName] = useState('The Sharma Family');
  const [customMessage, setCustomMessage] = useState('A Gift of Goodness & Health');
  const [selectedTheme, setSelectedTheme] = useState(SLEEVE_THEMES[0]);
  const [activeSpiceTab, setActiveSpiceTab] = useState<string>('cardamom');
  const [addedToast, setAddedToast] = useState<string | null>(null);

  const handleSelectPreset = (preset: { label: string; sub: string }) => {
    setOccasion(preset.label);
    setSubGreeting(preset.sub);
  };

  const createOrderItem = (): DomesticOrderItem => ({
    productId: `gift-hamper-4spices-${selectedSize.id}`,
    productName: `Cardanova 4-in-1 Luxury Spice Gift Hamper (${selectedSize.title})`,
    gradeBadge: 'Curated 4-Spice Box',
    weight: selectedSize.weight,
    quantity,
    unitPriceInr: selectedSize.priceInr,
    totalPriceInr: selectedSize.priceInr * quantity,
    image: '/images/cardanova-gift-hamper-4spices.jpg',
    customLabel: {
      occasion: `${occasion} • ${subGreeting}`.trim(),
      recipientName: recipientName.trim(),
      customMessage: customMessage.trim(),
    },
  });

  const handleAddToCart = () => {
    const item = createOrderItem();
    if (onAddToCart) {
      onAddToCart(item);
      setAddedToast(`Added ${quantity}x Custom Gift Hamper to Cart • ₹${item.totalPriceInr.toLocaleString('en-IN')}`);
      setTimeout(() => setAddedToast(null), 3500);
    }
  };

  const handleBuyNow = () => {
    const item = createOrderItem();
    if (onBuyNow) {
      onBuyNow(item);
    }
  };

  const handleOpenBulkInquiry = () => {
    if (onOpenQuoteModal) {
      onOpenQuoteModal('Custom 4-in-1 Spice Gift Hampers (Bulk/Corporate)', undefined, 'India');
    }
  };

  return (
    <section
      id="gifting"
      className={`relative overflow-hidden bg-[#FAF8F5] text-[#112D15] ${
        standalone ? 'pt-28 pb-20' : 'py-16 sm:py-24'
      } border-b border-stone-200`}
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {addedToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-24 left-1/2 z-[800] bg-[#112D15] text-[#FAF8F5] px-6 py-3 rounded-full shadow-2xl border border-[#C5A046] flex items-center gap-3 text-xs sm:text-sm font-medium"
          >
            <div className="w-5 h-5 rounded-full bg-[#C5A046] text-[#071309] flex items-center justify-center font-bold">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span>{addedToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#8B712A]/40 bg-[#FFF9ED] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#8B712A] mb-4">
            <Gift className="w-3.5 h-3.5 text-[#C5A046]" />
            <span>Cardanova Artisanal Gifting • 4 Kerala Spices</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-[#112D15] tracking-tight leading-tight">
            Curated 4-in-1 Luxury Spice Gift Hamper
          </h2>

          <p className="mt-3.5 text-sm sm:text-base text-stone-600 font-light leading-relaxed">
            Four quintessential hand-harvested spices from the misty hills of Idukki in an airtight 4-compartment presentation box. Choose your hamper size and <strong className="text-[#112D15] font-semibold">personalize the decorative sleeve</strong> with your own festive greeting and family or corporate name.
          </p>
        </div>

        {/* Main Grid: Live Mockup / Visual Left + Interactive Customizer Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-16">
          
          {/* ── LEFT COLUMN: Clean Gift Hamper Image ── */}
          <div className="lg:col-span-6 flex flex-col gap-5 sticky top-28">
            <div className="relative rounded-3xl overflow-hidden bg-white border border-stone-200/90 shadow-xl p-3 sm:p-4 group">
              <div className="relative rounded-2xl overflow-hidden bg-stone-100 aspect-[4/4.2] flex items-center justify-center">
                <img
                  src="/images/cardanova-gift-hamper-4spices.jpg"
                  alt="Cardanova 4-in-1 Luxury Spice Gift Hamper with Cinnamon, Black Pepper, Cloves and Cardamom"
                  className="w-full h-full object-cover select-none transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
              </div>
            </div>

            {/* Quality & Delivery Assurances */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-white border border-stone-200/80 shadow-xs">
                <ShieldCheck className="w-5 h-5 mx-auto text-emerald-700 mb-1" />
                <p className="font-semibold text-[#112D15] text-[11px]">Airtight Acrylic</p>
                <p className="text-[10px] text-stone-500">Zero moisture seepage</p>
              </div>
              <div className="p-3 rounded-2xl bg-white border border-stone-200/80 shadow-xs">
                <Truck className="w-5 h-5 mx-auto text-[#8B712A] mb-1" />
                <p className="font-semibold text-[#112D15] text-[11px]">Pan-India Express</p>
                <p className="text-[10px] text-stone-500">Free above ₹1,000</p>
              </div>
              <div className="p-3 rounded-2xl bg-white border border-stone-200/80 shadow-xs">
                <Sparkles className="w-5 h-5 mx-auto text-amber-600 mb-1" />
                <p className="font-semibold text-[#112D15] text-[11px]">Foil-Stamped</p>
                <p className="text-[10px] text-stone-500">Bespoke customized sleeve</p>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN: Configuration & Customizer Controls ── */}
          <div className="lg:col-span-6 space-y-6">

            {/* 1. Package Size Selector */}
            <div className="rounded-3xl bg-white p-5 sm:p-7 border border-stone-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-normal text-[#112D15] flex items-center gap-2">
                    <Layers className="w-5 h-5 text-[#8B712A]" />
                    Step 1: Choose Package Size
                  </h3>
                  <p className="text-xs text-stone-500">
                    All sizes contain the 4 signature spices. Weight varies per compartment.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {GIFT_HAMPER_SIZES.map((sizeOpt) => {
                  const isSelected = selectedSize.id === sizeOpt.id;
                  const discountPct = Math.round(
                    ((sizeOpt.originalPriceInr - sizeOpt.priceInr) / sizeOpt.originalPriceInr) * 100
                  );

                  return (
                    <div
                      key={sizeOpt.id}
                      onClick={() => setSelectedSize(sizeOpt)}
                      className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[#8B712A] bg-[#FFF9ED] shadow-md ring-2 ring-[#C5A046]/20'
                          : 'border-stone-200/80 bg-white hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
                              isSelected ? 'border-[#8B712A] bg-[#8B712A]' : 'border-stone-300'
                            }`}
                          >
                            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>

                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-display font-semibold text-sm sm:text-base text-[#112D15]">
                                {sizeOpt.title}
                              </span>
                              {sizeOpt.badge && (
                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C5A046] text-[#071309]">
                                  {sizeOpt.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-stone-600 font-medium mt-0.5">
                              {sizeOpt.subtitle}
                            </p>
                            <p className="text-[11px] text-stone-400 mt-1">
                              Box Size: {sizeOpt.boxDimensions} • {sizeOpt.description}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-bold text-base sm:text-lg text-[#112D15]">
                            ₹{sizeOpt.priceInr.toLocaleString('en-IN')}
                          </div>
                          <div className="text-xs text-stone-400 line-through">
                            ₹{sizeOpt.originalPriceInr.toLocaleString('en-IN')}
                          </div>
                          <span className="text-[10px] font-bold text-emerald-700">
                            {discountPct}% OFF
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. Interactive Sleeve Customizer */}
            <div className="rounded-3xl bg-white p-5 sm:p-7 border border-stone-200/80 shadow-sm space-y-5">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-normal text-[#112D15] flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-[#8B712A]" />
                  Step 2: Customize Your Gift Sleeve
                </h3>
                <p className="text-xs text-stone-500">
                  Enter recipient name and greeting. The metallic sleeve updates instantly on the left preview!
                </p>
              </div>

              {/* Quick Occasion Presets */}
              <div>
                <label className="block text-xs font-semibold text-[#112D15] uppercase tracking-wider mb-2">
                  Select Occasion or Preset
                </label>
                <div className="flex flex-wrap gap-2">
                  {OCCASION_PRESETS.map((preset) => {
                    const isCurrent = occasion === preset.label;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => handleSelectPreset(preset)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-[#112D15] text-[#FAF8F5] shadow-sm'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#112D15] uppercase tracking-wider mb-1">
                    Occasion / Main Heading
                  </label>
                  <input
                    type="text"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    placeholder="e.g. Happy Diwali"
                    maxLength={32}
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF8F5] px-3.5 py-2.5 text-xs sm:text-sm text-[#112D15] focus:outline-none focus:ring-2 focus:ring-[#8B712A] focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#112D15] uppercase tracking-wider mb-1">
                    Subtitle / Festival Tag
                  </label>
                  <input
                    type="text"
                    value={subGreeting}
                    onChange={(e) => setSubGreeting(e.target.value)}
                    placeholder="e.g. Festival of Lights"
                    maxLength={32}
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF8F5] px-3.5 py-2.5 text-xs sm:text-sm text-[#112D15] focus:outline-none focus:ring-2 focus:ring-[#8B712A] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#112D15] uppercase tracking-wider mb-1">
                    Presented To / Family Name
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. The Sharma Family or Amal & Sarah"
                    maxLength={38}
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF8F5] px-3.5 py-2.5 text-xs sm:text-sm text-[#112D15] focus:outline-none focus:ring-2 focus:ring-[#8B712A] focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#112D15] uppercase tracking-wider mb-1">
                    Personalized Short Message
                  </label>
                  <input
                    type="text"
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    placeholder="e.g. A Gift of Goodness & Prosperity"
                    maxLength={50}
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF8F5] px-3.5 py-2.5 text-xs sm:text-sm text-[#112D15] focus:outline-none focus:ring-2 focus:ring-[#8B712A] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Sleeve Theme Switcher */}
              <div>
                <label className="block text-xs font-semibold text-[#112D15] uppercase tracking-wider mb-2">
                  Sleeve Color Scheme
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {SLEEVE_THEMES.map((theme) => {
                    const isSelected = selectedTheme.id === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setSelectedTheme(theme)}
                        className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#8B712A] bg-[#FFF9ED] font-semibold text-[#8B712A] ring-1 ring-[#8B712A]'
                            : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20"
                          style={{ background: theme.bandGradient }}
                        />
                        <span>{theme.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Sleeve Preview */}
              <div
                className="p-4 rounded-2xl border border-[#C5A046]/40 shadow-sm text-center transition-all duration-300"
                style={{
                  background: selectedTheme.bandGradient,
                }}
              >
                <div className="flex items-center justify-between text-[9px] uppercase tracking-widest text-[#E2BF63] font-semibold mb-1 px-1">
                  <span>✦ Customized Sleeve Preview ✦</span>
                  <span className="font-mono text-stone-300">{selectedTheme.name}</span>
                </div>
                <div className="inline-block px-5 py-2 rounded-full border border-[#C5A046] bg-[#071309]/95 my-1 max-w-full shadow-md">
                  <div className="text-[10px] text-[#C5A046] tracking-wider uppercase font-mono">
                    ✦ {subGreeting || 'A Gift of Goodness'} ✦
                  </div>
                  <div className="font-serif italic font-bold text-base sm:text-lg text-[#FAF8F5] text-amber-200">
                    {occasion || 'Happy Festive Season'}
                  </div>
                  {recipientName && (
                    <div className="text-xs text-white/90 font-medium border-t border-[#C5A046]/40 mt-1 pt-0.5">
                      {recipientName}
                    </div>
                  )}
                </div>
                {customMessage && (
                  <p className="text-[11px] text-stone-200 italic font-serif mt-1">
                    "{customMessage}"
                  </p>
                )}
              </div>
            </div>

            {/* 3. Action Panel: Quantity, Total & Purchase Buttons */}
            <div className="rounded-3xl bg-[#112D15] text-[#FAF8F5] p-5 sm:p-7 shadow-xl space-y-5 border border-[#C5A046]/40">
              <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-white/10">
                <div>
                  <span className="text-[11px] font-mono tracking-wider text-[#C5A046] uppercase block">
                    Total Order Value
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="font-display text-2xl sm:text-3xl font-bold text-white">
                      ₹{(selectedSize.priceInr * quantity).toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-stone-400 line-through">
                      ₹{(selectedSize.originalPriceInr * quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-400 font-medium">
                    ✓ Includes Custom Printed Sleeve + Express Delivery
                  </span>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3">
                  <span className="text-xs text-stone-300">Quantity:</span>
                  <div className="flex items-center rounded-xl border border-white/20 bg-white/10 p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 text-white transition-colors cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center font-bold text-sm select-none">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                      className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 text-white transition-colors cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full py-3.5 px-4 rounded-full border border-[#C5A046] text-[#C5A046] hover:bg-[#C5A046]/10 font-semibold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full py-3.5 px-4 rounded-full gold-gradient-bg text-[#071309] font-bold text-xs tracking-wider uppercase shadow-xl hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer gold-glow"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Buy Now with UPI</span>
                </button>
              </div>

              <div className="pt-2 text-center border-t border-white/10 flex items-center justify-between text-[11px] text-stone-400">
                <span>Looking for corporate gifting (25+ units)?</span>
                <button
                  type="button"
                  onClick={handleOpenBulkInquiry}
                  className="text-[#C5A046] hover:underline font-semibold cursor-pointer"
                >
                  Request Bulk Quote →
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* ── SPICE HIGHLIGHT SECTION: The 4 Signature Spices In Depth ── */}
        <div className="rounded-3xl bg-white p-6 sm:p-10 border border-stone-200/80 shadow-xs">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="text-[11px] font-mono tracking-widest text-[#8B712A] uppercase font-semibold block mb-1">
              Curated Botanical Assortment
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-normal text-[#112D15]">
              The 4 Main Spices in Every Hamper
            </h3>
            <p className="text-xs sm:text-sm text-stone-500 font-light mt-2">
              Every compartment contains 100% single-origin Kerala whole spices, carefully cured and graded to export standards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {FOUR_MAIN_SPICES.map((spice) => {
              const isSelected = activeSpiceTab === spice.id;
              return (
                <div
                  key={spice.id}
                  onClick={() => setActiveSpiceTab(spice.id)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#8B712A] bg-[#FFF9ED] shadow-md ring-1 ring-[#8B712A]/30'
                      : 'border-stone-200/80 bg-[#FAF8F5] hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8B712A] bg-[#8B712A]/10 px-2 py-0.5 rounded-full">
                      100% Kerala Origin
                    </span>
                    {spice.malayalamName && (
                      <span className="text-xs font-serif text-stone-400">
                        {spice.malayalamName}
                      </span>
                    )}
                  </div>

                  <h4 className="font-display text-base font-semibold text-[#112D15]">
                    {spice.name}
                  </h4>
                  <p className="text-xs font-medium text-emerald-800 mt-0.5">
                    {spice.sub}
                  </p>

                  <div className="mt-3 pt-3 border-t border-stone-200 text-xs space-y-1.5 text-stone-600">
                    <p>
                      <strong className="text-[#112D15]">Origin:</strong> {spice.origin}
                    </p>
                    <p>
                      <strong className="text-[#112D15]">Grade:</strong> {spice.grade}
                    </p>
                    <p className="text-[11px] text-stone-500 pt-1 leading-relaxed">
                      {spice.notes}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
