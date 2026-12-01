import React from 'react';
import { useApp } from '../context/AppContext';
import { Zap, ShieldCheck, Tag, Sparkles, ArrowRight } from 'lucide-react';

export const PromoBanners: React.FC = () => {
  const { applyCouponCode, setIsCartDrawerOpen, language, showToast } = useApp();

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code);
    showToast(`Coupon code "${code}" copied to clipboard!`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Banner 1: Hyperlocal Speed */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 to-emerald-950 text-white p-5 shadow-lg border border-emerald-700/50 flex flex-col justify-between">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-emerald-600/30 rounded-full blur-2xl pointer-events-none" />
          <div>
            <div className="inline-flex items-center gap-1.5 bg-emerald-700/80 text-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider mb-2">
              <Zap className="h-3 w-3 text-amber-300" />
              Mathura Express Delivery
            </div>
            <h3 className="text-lg font-black tracking-tight leading-snug">
              {language === 'hi' ? '25 मिनट में आपके द्वार पर' : 'Delivered in 20-30 Mins'}
            </h3>
            <p className="text-xs text-emerald-200/90 mt-1 line-clamp-2">
              Strict 5 km delivery radius ensures immediate bike dispatch from neighborhood stores.
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="font-semibold text-amber-300">Free delivery on ₹399+</span>
            <span className="text-[11px] text-emerald-300 flex items-center gap-1 font-bold">
              Live Radius Check <ArrowRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Banner 2: 100% Sealed Guarantee */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-600 to-amber-800 text-white p-5 shadow-lg border border-amber-500/50 flex flex-col justify-between">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />
          <div>
            <div className="inline-flex items-center gap-1.5 bg-amber-700/80 text-amber-100 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider mb-2">
              <ShieldCheck className="h-3 w-3 text-emerald-300" />
              100% Sealed Packaged Goods
            </div>
            <h3 className="text-lg font-black tracking-tight leading-snug">
              {language === 'hi' ? 'केवल ब्रांडेड पैकेटबंद सामान' : 'No Loose Groceries. Ever.'}
            </h3>
            <p className="text-xs text-amber-100/90 mt-1 line-clamp-2">
              Factory sealed biscuits, snacks, spices, packaged dairy, shampoos & hygiene essentials.
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="font-semibold text-amber-200">Fresh Batch & Expiry Verified</span>
            <span className="text-[11px] text-amber-100 flex items-center gap-1 font-bold">
              Quality Assured <ArrowRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Banner 3: Promo Coupon */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-stone-900 to-stone-950 text-white p-5 shadow-lg border border-stone-800 flex flex-col justify-between">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />
          <div>
            <div className="inline-flex items-center gap-1.5 bg-stone-800 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider mb-2">
              <Tag className="h-3 w-3 text-amber-400" />
              Mathura Festive Offer
            </div>
            <h3 className="text-lg font-black tracking-tight leading-snug">
              Flat ₹100 OFF on ₹499+
            </h3>
            <p className="text-xs text-stone-400 mt-1">
              Apply coupon at checkout for instant savings across all packaged essentials.
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div
              onClick={() => handleCopyCoupon('BRIJ100')}
              className="font-mono font-black text-xs bg-stone-800 hover:bg-stone-700 text-amber-400 border border-amber-400/40 px-2.5 py-1 rounded-lg cursor-pointer transition-colors flex items-center gap-1.5"
              title="Click to copy coupon code"
            >
              <span>BRIJ100</span>
              <span className="text-[10px] text-stone-400 uppercase font-sans">Copy</span>
            </div>
            <button
              onClick={() => setIsCartDrawerOpen(true)}
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
            >
              View Basket <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
