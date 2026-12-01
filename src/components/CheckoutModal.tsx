import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  MapPin,
  ShieldCheck,
  CreditCard,
  QrCode,
  Smartphone,
  Banknote,
  Building,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Lock,
  Phone,
  User,
} from 'lucide-react';
import { PaymentMethod } from '../types';
import { calculateHaversineDistanceKm } from '../utils/distance';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutModalOpen,
    setIsCheckoutModalOpen,
    cart,
    cartStore,
    cartSubtotal,
    cartDeliveryFee,
    cartPackagingFee,
    cartDiscount,
    cartFinalTotal,
    appliedCoupon,
    userAddress,
    setUserAddress,
    createOrder,
    setIsOrderTrackingModalOpen,
    settings,
    language,
    showToast,
  } = useApp();

  const [recipientName, setRecipientName] = useState(userAddress.recipientName);
  const [recipientPhone, setRecipientPhone] = useState(userAddress.phone);
  const [deliveryInstructions, setDeliveryInstructions] = useState('Ring bell twice. Handle sealed package carefully.');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('user@okhdfcbank');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  if (!isCheckoutModalOpen) return null;

  // Re-verify strict 5km distance at checkout
  const storeLat = cartStore ? cartStore.lat : 27.6478;
  const storeLng = cartStore ? cartStore.lng : 77.5522;
  const distanceKm = calculateHaversineDistanceKm(storeLat, storeLng, userAddress.lat, userAddress.lng);
  const isEligibleDistance = distanceKm <= settings.serviceRadiusKm;

  const handlePlaceOrder = async () => {
    if (!isEligibleDistance) {
      setErrorText(
        `Address is ${distanceKm} km away from store. Our strict delivery radius is ${settings.serviceRadiusKm} km.`
      );
      return;
    }

    if (!recipientName.trim() || !recipientPhone.trim()) {
      setErrorText('Please enter recipient name and valid phone number.');
      return;
    }

    setIsProcessing(true);
    setErrorText(null);

    const orderPayload = {
      storeId: cartStore?.id || 'store-bajaj-mart',
      customerName: recipientName,
      customerPhone: recipientPhone,
      deliveryAddress: {
        ...userAddress,
        recipientName,
        phone: recipientPhone,
      },
      items: cart.map((it) => ({
        productId: it.product.id,
        name: it.product.name,
        hindiName: it.product.hindiName,
        brand: it.product.brand,
        sellingUnit: it.product.sellingUnit,
        price: it.product.price,
        mrp: it.product.mrp,
        quantity: it.quantity,
        total: it.product.price * it.quantity,
        image: it.product.image,
      })),
      couponCode: appliedCoupon?.code,
      paymentMethod,
      deliveryInstructions,
    };

    const res = await createOrder(orderPayload);
    setIsProcessing(false);

    if (res.success && res.order) {
      setIsCheckoutModalOpen(false);
      setIsOrderTrackingModalOpen(true);
      showToast(`Order #${res.order.id} placed successfully!`);
    } else {
      setErrorText(res.error || 'Failed to place order. Please review basket.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-emerald-600" />
            <h3 className="font-extrabold text-stone-900 text-base">
              {language === 'hi' ? 'सुरक्षित चेकआउट' : 'Secure Hyperlocal Checkout'}
            </h3>
          </div>
          <button
            onClick={() => setIsCheckoutModalOpen(false)}
            className="text-stone-400 hover:text-stone-600 p-1.5 rounded-lg hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Distance Check Verification Banner */}
        <div
          className={`px-4 py-2.5 text-xs font-semibold flex items-center justify-between border-b ${
            isEligibleDistance
              ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
              : 'bg-rose-50 border-rose-100 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {isEligibleDistance ? (
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
            )}
            <span>
              {isEligibleDistance
                ? `Delivery Distance: ${distanceKm} km (Verified within 5 km service area)`
                : `Address exceeds service area (${distanceKm} km > ${settings.serviceRadiusKm} km limit)`}
            </span>
          </div>
          <span className="font-mono font-bold">~25 Mins</span>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {errorText && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          {/* Section 1: Delivery Address & Contact */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                1. Delivery Address in Mathura
              </span>
              <span className="text-xs font-bold text-emerald-700">{userAddress.locality}</span>
            </div>

            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-700 space-y-1">
              <p className="font-bold text-stone-900">
                {userAddress.flatNumber}, {userAddress.streetName}
              </p>
              <p className="text-stone-500">
                Landmark: {userAddress.landmark || 'Mathura City'} • Pincode: {userAddress.pincode}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-stone-600 block mb-1">
                  Recipient Name
                </label>
                <div className="relative flex items-center">
                  <User className="absolute left-3 h-3.5 w-3.5 text-stone-400" />
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-stone-200 focus:border-emerald-500 outline-none"
                    placeholder="Full Name"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-stone-600 block mb-1">
                  Contact Mobile Number
                </label>
                <div className="relative flex items-center">
                  <Phone className="absolute left-3 h-3.5 w-3.5 text-stone-400" />
                  <input
                    type="text"
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-stone-200 focus:border-emerald-500 outline-none"
                    placeholder="+91 98370 XXXXX"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Delivery Instructions */}
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400 block">
              2. Delivery Instructions
            </span>
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                'Leave at door',
                'Ring bell twice',
                'Call before arriving',
                'Do not ring bell (Baby sleeping)',
              ].map((inst) => (
                <button
                  key={inst}
                  type="button"
                  onClick={() => setDeliveryInstructions(inst)}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                    deliveryInstructions === inst
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 font-bold'
                      : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {inst}
                </button>
              ))}
            </div>
          </div>

          {/* Section 3: Payment Method */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400 block">
              3. Payment Method (Real Indian Gateway Simulation)
            </span>

            <div className="grid grid-cols-2 gap-2.5">
              {/* UPI */}
              <div
                onClick={() => setPaymentMethod('UPI')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  paymentMethod === 'UPI'
                    ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-600/20'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-bold text-stone-900">Instant UPI</span>
                </div>
                <p className="text-[10px] text-stone-500 mt-0.5">GPay / PhonePe / Paytm / BHIM</p>
              </div>

              {/* Card */}
              <div
                onClick={() => setPaymentMethod('CARD')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  paymentMethod === 'CARD'
                    ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-600/20'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-bold text-stone-900">Cards</span>
                </div>
                <p className="text-[10px] text-stone-500 mt-0.5">Visa, RuPay, MasterCard</p>
              </div>

              {/* Netbanking */}
              <div
                onClick={() => setPaymentMethod('NETBANKING')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  paymentMethod === 'NETBANKING'
                    ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-600/20'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-bold text-stone-900">Net Banking</span>
                </div>
                <p className="text-[10px] text-stone-500 mt-0.5">SBI, HDFC, ICICI, PNB</p>
              </div>

              {/* COD */}
              <div
                onClick={() => setPaymentMethod('COD')}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  paymentMethod === 'COD'
                    ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-600/20'
                    : 'border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Banknote className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-bold text-stone-900">Cash on Delivery</span>
                </div>
                <p className="text-[10px] text-stone-500 mt-0.5">Pay cash to delivery partner</p>
              </div>
            </div>

            {/* Payment sub-details */}
            {paymentMethod === 'UPI' && (
              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 text-xs space-y-2">
                <span className="font-semibold text-emerald-950 block">Enter UPI VPA or Scan QR Code:</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="flex-1 bg-white text-xs px-3 py-1.5 rounded-lg border border-emerald-300 outline-none"
                    placeholder="mobile@upi or id@okhdfcbank"
                  />
                  <span className="inline-flex items-center px-2 py-1 bg-emerald-200 text-emerald-900 font-bold rounded-lg text-[10px]">
                    Verified
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Bill Summary */}
          <div className="border-t border-stone-200 pt-4 space-y-1.5 text-xs">
            <div className="flex justify-between text-stone-600">
              <span>Items Total ({cart.length} items)</span>
              <span>₹{cartSubtotal}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Delivery Fee (Within 5 km)</span>
              <span>{cartDeliveryFee === 0 ? 'FREE' : `₹${cartDeliveryFee}`}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Hygienic Tamper-Proof Packaging</span>
              <span>₹{cartPackagingFee}</span>
            </div>
            {cartDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Discount ({appliedCoupon?.code})</span>
                <span>- ₹{cartDiscount}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-black text-stone-900 border-t border-stone-200 pt-2">
              <span>Final Total Payable</span>
              <span className="text-emerald-700">₹{cartFinalTotal}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-stone-500 block">Total Amount</span>
            <span className="text-base font-black text-stone-900">₹{cartFinalTotal}</span>
          </div>

          <button
            disabled={isProcessing || !isEligibleDistance}
            onClick={handlePlaceOrder}
            className={`px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white shadow-lg flex items-center gap-2 transition-all ${
              isProcessing || !isEligibleDistance
                ? 'bg-stone-400 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-700/20 hover:scale-[1.02] cursor-pointer'
            }`}
          >
            <span>{isProcessing ? 'Verifying & Placing...' : 'Place Order & Pay'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
