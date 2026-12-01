import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Tag,
  ShieldAlert,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Check,
  Percent,
} from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const {
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartStore,
    cartSubtotal,
    cartDeliveryFee,
    cartPackagingFee,
    cartDiscount,
    cartFinalTotal,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    settings,
    setIsCheckoutModalOpen,
    activeStoreEligibility,
    language,
    showToast,
  } = useApp();

  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  if (!isCartDrawerOpen) return null;

  const handleApplyCoupon = async (codeToApply?: string) => {
    const code = codeToApply || couponInput;
    if (!code.trim()) return;
    setApplying(true);
    const res = await applyCouponCode(code);
    setApplying(false);
    if (res.success) {
      setCouponInput('');
    } else {
      showToast(res.message);
    }
  };

  const freeDeliveryThreshold = settings.freeDeliveryThreshold || 399;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartSubtotal);

  const isBelowMinOrder = cartSubtotal < settings.minOrderValue;
  const isEligibleDelivery = activeStoreEligibility ? activeStoreEligibility.isEligible : true;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col border-l border-stone-200 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-emerald-600" />
            <div>
              <h3 className="font-extrabold text-stone-900 text-base">
                {language === 'hi' ? 'आपकी बास्केट' : 'Your Basket'}
              </h3>
              {cartStore && (
                <p className="text-[11px] text-stone-500 font-medium">
                  Store: <strong className="text-stone-700">{cartStore.name}</strong>
                </p>
              )}
            </div>
          </div>
          <button
            onClick={() => setIsCartDrawerOpen(false)}
            className="text-stone-400 hover:text-stone-600 p-1.5 rounded-lg hover:bg-stone-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 5 KM Radius Delivery Warning Banner if customer outside service area */}
        {activeStoreEligibility && !activeStoreEligibility.isEligible && (
          <div className="bg-rose-50 border-b border-rose-200 px-4 py-2.5 flex items-center gap-2.5 text-xs text-rose-800">
            <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0" />
            <span>
              Your address is <strong>{activeStoreEligibility.distanceKm} km</strong> away. We strictly deliver within <strong>5.0 km</strong> radius in Mathura.
            </span>
          </div>
        )}

        {/* Free delivery progress bar */}
        {cart.length > 0 && (
          <div className="bg-emerald-50/70 border-b border-emerald-100 px-4 py-2.5 text-xs">
            {remainingForFreeDelivery === 0 ? (
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <span>Free delivery unlocked on this order!</span>
              </div>
            ) : (
              <div>
                <p className="text-emerald-800 font-medium">
                  Add <strong className="font-bold">₹{remainingForFreeDelivery}</strong> more to unlock FREE delivery!
                </p>
                <div className="w-full bg-emerald-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (cartSubtotal / freeDeliveryThreshold) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-400 space-y-3">
              <div className="h-16 w-16 rounded-full bg-stone-100 flex items-center justify-center text-stone-300">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <div>
                <h4 className="font-bold text-stone-700 text-sm">Your basket is empty</h4>
                <p className="text-xs text-stone-400 mt-1">
                  Explore sealed packaged groceries & hygiene essentials from nearby Mathura stores.
                </p>
              </div>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-stone-200 bg-stone-50/50"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="h-14 w-14 object-cover rounded-lg border border-stone-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h5 className="text-xs font-bold text-stone-900 truncate">
                    {language === 'hi' ? item.product.hindiName : item.product.name}
                  </h5>
                  <p className="text-[11px] text-stone-500 mt-0.5 truncate">
                    {item.product.sellingUnit} • Exp: {item.product.expiryDate}
                  </p>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-xs font-black text-stone-900">₹{item.product.price}</span>
                    {item.product.mrp > item.product.price && (
                      <span className="text-[10px] text-stone-400 line-through">₹{item.product.mrp}</span>
                    )}
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center bg-white border border-stone-200 rounded-lg overflow-hidden shrink-0 shadow-2xs">
                  <button
                    onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                    className="p-1.5 hover:bg-stone-100 text-stone-600 transition-colors"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="px-2 text-xs font-black text-stone-800 min-w-[20px] text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                    className="p-1.5 hover:bg-stone-100 text-stone-600 transition-colors"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Footer: Coupons, Bill Breakdown & Checkout */}
        {cart.length > 0 && (
          <div className="border-t border-stone-200 bg-stone-50 p-4 space-y-3.5">
            {/* Coupon Code Section */}
            <div className="space-y-1.5">
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-emerald-100/70 border border-emerald-300 p-2.5 rounded-xl text-xs">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-emerald-700" />
                    <div>
                      <span className="font-mono font-bold text-emerald-900">{appliedCoupon.code}</span>
                      <p className="text-[11px] text-emerald-700">Saved ₹{cartDiscount} on this order</p>
                    </div>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-emerald-700 hover:text-emerald-900 font-bold text-xs"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code (e.g. BRIJ100)"
                    className="flex-1 text-xs px-3 py-2 bg-white rounded-xl border border-stone-300 uppercase font-mono tracking-wider outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={() => handleApplyCoupon()}
                    disabled={applying || !couponInput.trim()}
                    className="bg-stone-900 hover:bg-stone-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    {applying ? 'Applying...' : 'Apply'}
                  </button>
                </div>
              )}
            </div>

            {/* Bill Details */}
            <div className="space-y-1.5 text-xs border-t border-stone-200/80 pt-2.5">
              <div className="flex justify-between text-stone-600">
                <span>Items Subtotal</span>
                <span>₹{cartSubtotal}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Delivery Fee (Within 5 km)</span>
                <span>{cartDeliveryFee === 0 ? <strong className="text-emerald-700">FREE</strong> : `₹${cartDeliveryFee}`}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Tamper-Proof Packaging Fee</span>
                <span>₹{cartPackagingFee}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Coupon Discount</span>
                  <span>- ₹{cartDiscount}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-black text-stone-900 border-t border-stone-200 pt-2">
                <span>To Pay</span>
                <span>₹{cartFinalTotal}</span>
              </div>
            </div>

            {/* Minimum Order Warning */}
            {isBelowMinOrder && (
              <p className="text-[11px] text-amber-700 font-semibold bg-amber-50 p-2 rounded-lg border border-amber-200 text-center">
                Minimum order amount for delivery is ₹{settings.minOrderValue}. Add ₹{settings.minOrderValue - cartSubtotal} more.
              </p>
            )}

            {/* Checkout Action Button */}
            <button
              disabled={Boolean(isBelowMinOrder || (activeStoreEligibility && !activeStoreEligibility.isEligible))}
              onClick={() => {
                setIsCartDrawerOpen(false);
                setIsCheckoutModalOpen(true);
              }}
              className={`w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white shadow-lg flex items-center justify-between transition-all ${
                isBelowMinOrder || (activeStoreEligibility && !activeStoreEligibility.isEligible)
                  ? 'bg-stone-400 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-700/20 hover:scale-[1.01] cursor-pointer'
              }`}
            >
              <span>{language === 'hi' ? 'चेकआउट और भुगतान' : 'Proceed to Checkout'}</span>
              <div className="flex items-center gap-1.5">
                <span>₹{cartFinalTotal}</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
