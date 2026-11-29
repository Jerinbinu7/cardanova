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
      q: 'What are the available package sizes?',
      a: 'We offer three size options: the 200g Classic Box (50g per spice), the 400g Signature Hamper (100g per spice — our bestseller as pictured), and the 800g Grand Imperial Reserve Box (200g per spice).',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      {/* Hero Banner for Dedicated Page */}
      <section className="relative overflow-hidden bg-[#071309] text-[#FAF8F5] pt-32 pb-16 lg:pt-36 lg:pb-20 border-b border-[#C5A046]/30">
        <div className="absolute inset-0 opacity-15"
          style={{ backgroundImage: 'radial-gradient(circle, rgba(197,160,70,0.8) 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A046]/40 bg-[#0E2813] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#E2BF63] mb-4">
            <Gift className="w-3.5 h-3.5 text-[#C5A046]" />
            <span>Artisanal Festive & Corporate Collection</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-normal text-[#FAF8F5] tracking-tight leading-tight max-w-4xl mx-auto">
            Bespoke Kerala Spice <span className="font-serif italic text-[#E2BF63]">Gift Hampers</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-stone-300 font-light max-w-2xl mx-auto leading-relaxed">
            A meaningful gift of genuine culinary wellness. Handcrafted 4-compartment acrylic presentation box containing Idukki's finest export-grade spices with your own personalized decorative sleeve.
          </p>
        </div>
      </section>

      {/* Main Interactive Customizer Section */}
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
