import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Gift, Sparkles, ShieldCheck, Truck, HelpCircle, CheckCircle2, ChevronRight } from 'lucide-react';
import GiftHamperSection from './GiftHamperSection';
import { DomesticOrderItem } from '../types/domestic';

interface GiftHamperPageProps {
  onAddToCart?: (item: DomesticOrderItem) => void;
  onBuyNow?: (item: DomesticOrderItem) => void;
  onOpenQuoteModal?: (grade?: string, pricePerKg?: number, country?: string) => void;
  onNavigateToShop?: () => void;
}

export default function GiftHamperPage({
  onAddToCart,
  onBuyNow,
  onOpenQuoteModal,
  onNavigateToShop,
}: GiftHamperPageProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const FAQ_LIST = [
    {
      q: 'Can I customize the greeting and name printed on the sleeve?',
      a: 'Yes, absolutely! Every 4-in-1 gift hamper includes a bespoke metallic sleeve where you can print your preferred occasion (e.g. Happy Diwali, Season’s Greetings), recipient family name, and personalized greeting at no extra charge.',
    },
    {
      q: 'What are the 4 spices inside the package?',
      a: 'Each hamper contains 4 premier whole spices directly from Kerala: Hand-rolled Ceylon Cinnamon sticks, Tellicherry TGSEB Bold Black Pepper, Hand-selected Aromatic Whole Cloves, and 8.0mm+ Estate Bold Green Cardamom.',
    },
    {
      q: 'How long do the spices stay fresh in this packaging?',
      a: 'Our crystal-clear acrylic box features an airtight hermetic lid design that seals in delicate volatile oils. The spices remain aromatic and fresh for up to 18-24 months in cool, dry conditions away from direct sunlight.',
    },
    {
      q: 'Do you offer bulk corporate or wedding gifting discounts?',
      a: 'Yes! For orders exceeding 25 hampers, we offer bespoke corporate branding (including custom logos and color ribbons) alongside wholesale volume pricing. Simply click "Request Bulk Quote" to get an immediate quotation.',
    },
    {
      q: 'What is the standard packaging size?',
      a: 'Our standard packaging size is 250 g, sealed in an airtight aroma-lock pack to preserve freshness, vibrant green color, and essential oils from our Idukki estates.',
    },
    {
      q: 'Where can I buy authentic Idukki green cardamom online in India?',
      a: 'You can order single-origin, estate-direct green cardamom directly from Cardanova Spices. Every pack is sourced from the cardamom hills of Idukki, Kerala, flue-cured at source, and shipped pan-India with airtight freshness protection.',
    },
    {
      q: 'What makes Kerala GI-tagged Alleppey Green Cardamom better than regular elaichi?',
      a: 'Alleppey Green Cardamom from Idukki is prized globally for its deep green hue, plump bold pods, and high concentration of natural essential oils (1,8-cineole and alpha-terpinyl acetate), delivering a richer sweet-floral aroma in chai, biryanis, and desserts.',
    },
    {
      q: 'Are Cardanova spices natural and free from artificial colors or preservatives?',
      a: 'Yes. All Cardanova whole spices are 100% pure, sun-dried or flue-cured at source, with zero artificial dyes, fillers, or chemical preservatives.',
    },
    {
      q: 'Can I cancel my order after placing it?',
      a: 'Yes, you can cancel any order directly from your My Account drawer before it is dispatched. Once dispatched, please contact our support team for assistance.',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Compact dark header strip so the fixed header reads clearly */}
      <div className="bg-[#071309] pt-24 sm:pt-28 pb-6 border-b border-[#C5A046]/20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h1 className="font-display text-2xl sm:text-3xl font-normal text-[#FAF8F5] tracking-tight">
            Kerala Spice Gift Hampers
          </h1>
          <p className="text-xs text-stone-300 font-light">
            Order 1 pc, 2 pcs, 10 pcs, or any custom quantity with free sleeve printing
          </p>
        </div>
      </div>

      {/* Clean Single-View Product Layout (No multi-step wizard) */}
      <GiftHamperSection
        onAddToCart={onAddToCart}
        onBuyNow={onBuyNow}
        onOpenQuoteModal={onOpenQuoteModal}
        standalone={false}
      />

      {/* Gifting FAQs */}
      <section className="py-16 sm:py-20 bg-white border-b border-stone-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B712A] uppercase tracking-wider mb-2">
              <HelpCircle className="w-4 h-4" />
              <span>Gifting Questions</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl text-[#112D15]">
              Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-4">
            {FAQ_LIST.map((faq, idx) => (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 hover:border-[#8B712A]/40 transition-colors"
              >
                <h4 className="font-display text-base font-semibold text-[#112D15] flex items-start gap-2.5">
                  <span className="text-[#8B712A] font-mono">Q.</span>
                  <span>{faq.q}</span>
                </h4>
                <p className="mt-2 text-xs sm:text-sm text-stone-600 font-light leading-relaxed pl-6">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
