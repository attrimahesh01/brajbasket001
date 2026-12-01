import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Package,
  CheckCircle2,
  Clock,
  Bike,
  ShieldCheck,
  Phone,
  AlertCircle,
  RotateCcw,
  Receipt,
  MapPin,
  KeyRound,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react';
import { OrderStatus } from '../types';

export const OrderTrackingModal: React.FC = () => {
  const {
    isOrderTrackingModalOpen,
    setIsOrderTrackingModalOpen,
    activeOrder,
    setActiveOrder,
    orders,
    cancelOrder,
    addToCart,
    setIsCartDrawerOpen,
    language,
    showToast,
  } = useApp();

  const [isCancelPromptOpen, setIsCancelPromptOpen] = useState(false);
  const [customerCancelReason, setCustomerCancelReason] = useState('Ordered by mistake');
  const [cancelling, setCancelling] = useState(false);

  if (!isOrderTrackingModalOpen) return null;

  const order = activeOrder || orders[0];

  if (!order) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4">
        <div className="bg-white p-6 rounded-2xl max-w-sm text-center space-y-3">
          <Package className="h-10 w-10 text-stone-300 mx-auto" />
          <h4 className="font-bold text-stone-800">No orders placed yet</h4>
          <p className="text-xs text-stone-500">
            Explore 100% sealed packaged goods from stores near G.L. Bajaj Group of Institutions, Mathura.
          </p>
          <button
            onClick={() => setIsOrderTrackingModalOpen(false)}
            className="w-full bg-emerald-600 text-white font-bold text-xs py-2 rounded-xl"
          >
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  const steps: { status: OrderStatus; label: string; desc: string }[] = [
    { status: 'Confirmed', label: 'Order Confirmed', desc: 'Order received & stock reserved' },
    { status: 'Processing', label: 'Packaging & Quality Check', desc: 'Tamper-proof seal & expiry verified' },
    { status: 'Ready for Dispatch', label: 'Ready for Dispatch', desc: 'Bagged & assigned to delivery runner' },
    { status: 'Out for Delivery', label: 'Out for Delivery', desc: 'Rider is on the way to your door' },
    { status: 'Delivered', label: 'Delivered', desc: 'Verified with 4-digit OTP' },
  ];

  const statusHierarchy: Record<OrderStatus, number> = {
    'Pending': 0,
    'Confirmed': 1,
    'Processing': 2,
    'Ready for Dispatch': 3,
    'Out for Delivery': 4,
    'Delivered': 5,
    'Cancelled': -1,
    'Payment Failed': -1,
    'Refund Pending': -1,
    'Refunded': -1,
  };

  const currentStepIndex = statusHierarchy[order.orderStatus] ?? 0;
  const isCancelled = order.orderStatus === 'Cancelled';
  const isDelivered = order.orderStatus === 'Delivered';
  const isRefunded = order.paymentStatus === 'REFUNDED' || order.refundStatus === 'REFUNDED';

  const handleConfirmCustomerCancel = async () => {
    setCancelling(true);
    const res = await cancelOrder(order.id, 'customer', customerCancelReason);
    setCancelling(false);
    if (res.success) {
      setIsCancelPromptOpen(false);
    }
  };

  const handleReorder = () => {
    order.items.forEach((item) => {
      addToCart(
        {
          id: item.productId,
          storeId: order.storeId,
          storeName: order.storeName,
          name: item.name,
          hindiName: item.hindiName,
          brand: item.brand,
          category: 'Packaged Food',
          subcategory: 'Biscuits & Cookies',
          mrp: item.mrp,
          price: item.price,
          sellingUnit: item.sellingUnit,
          stock: 50,
          minStockAlert: 5,
          image: item.image,
          barcode: '8901000000000',
          batchNumber: 'REORDER-BATCH',
          expiryDate: '2027-04-01',
          storageInfo: 'Ambient',
          packagingType: 'Factory Sealed Pack',
          description: item.name,
          rating: 4.8,
          reviewsCount: 10,
          isPackagedVerified: true,
        },
        item.quantity
      );
    });
    setIsOrderTrackingModalOpen(false);
    setIsCartDrawerOpen(true);
    showToast('Items added to basket for reorder!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header with Order Selector dropdown if multiple orders exist */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-stone-900 text-sm">
                Order #{order.id}
              </span>

              {orders.length > 1 && (
                <select
                  value={order.id}
                  onChange={(e) => {
                    const found = orders.find((o) => o.id === e.target.value);
                    if (found) setActiveOrder(found);
                  }}
                  className="text-[11px] font-bold bg-white border border-stone-200 rounded-lg px-2 py-0.5 outline-none"
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      #{o.id} ({o.orderStatus})
                    </option>
                  ))}
                </select>
              )}

              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  isCancelled
                    ? 'bg-rose-100 text-rose-800'
                    : isDelivered
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800 animate-pulse'
                }`}
              >
                {order.orderStatus}
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Fulfilled by <strong>{order.storeName}</strong> • {order.distanceKm} km away (Near G.L. Bajaj Mathura)
            </p>
          </div>

          <button
            onClick={() => setIsOrderTrackingModalOpen(false)}
            className="text-stone-400 hover:text-stone-600 p-1.5 rounded-lg hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-6">
          {/* OTP Card for Customer */}
          {!isCancelled && !isDelivered && (
            <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-2xl p-4 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
                  <KeyRound className="h-4 w-4" />
                  <span>Delivery Security OTP</span>
                </div>
                <h4 className="text-sm font-bold mt-1">
                  Share this 4-digit OTP only with delivery agent upon arrival
                </h4>
                <p className="text-[11px] text-emerald-200/80 mt-0.5">
                  Protects your factory-sealed packaged groceries.
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md px-6 py-2.5 rounded-xl border border-white/20 text-center shrink-0">
                <span className="text-[10px] uppercase font-bold text-emerald-300 tracking-wider block">
                  Customer OTP
                </span>
                <span className="text-3xl font-black font-mono tracking-widest text-amber-300">
                  {order.deliveryOtp}
                </span>
              </div>
            </div>
          )}

          {/* Cancelled Banner */}
          {isCancelled && (
            <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-xs text-rose-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <AlertCircle className="h-4 w-4 text-rose-600" />
                  <span>Order Cancelled</span>
                </div>
                {order.cancelledBy && (
                  <span className="text-[10px] uppercase font-bold bg-rose-200/70 text-rose-900 px-2 py-0.5 rounded">
                    Cancelled by {order.cancelledBy}
                  </span>
                )}
              </div>
              <p>Reason: {order.cancelReason || 'Cancelled by customer'}</p>
              <div className="pt-1.5 border-t border-rose-200 text-emerald-800 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>
                  {isRefunded
                    ? `Refund of ₹${order.finalTotal} completed to original payment method (${order.paymentMethod}).`
                    : 'Refund initiated. Amount will be credited back within 2-4 hours.'}
                </span>
              </div>
            </div>
          )}

          {/* Live Progress Timeline */}
          {!isCancelled && (
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-stone-400 block mb-3">
                Live Delivery Timeline (5 KM Hyperlocal)
              </span>

              <div className="space-y-4 relative pl-6 border-l-2 border-stone-200 ml-3">
                {steps.map((step, idx) => {
                  const stepNum = idx + 1;
                  const isDone = currentStepIndex >= stepNum;
                  const isCurrent = currentStepIndex === stepNum;

                  return (
                    <div key={step.status} className="relative">
                      <span
                        className={`absolute -left-[31px] top-0 h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                          isDone
                            ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                            : isCurrent
                            ? 'bg-amber-500 text-white ring-4 ring-amber-100 animate-pulse'
                            : 'bg-stone-200 text-stone-500'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : stepNum}
                      </span>

                      <div>
                        <p
                          className={`text-xs font-bold ${
                            isDone ? 'text-emerald-900' : isCurrent ? 'text-amber-800' : 'text-stone-400'
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-[11px] text-stone-500 mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Delivery Partner Details */}
          {order.deliveryPartner && !isCancelled && (
            <div className="bg-stone-50 rounded-xl p-3.5 border border-stone-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm shrink-0">
                  <Bike className="h-5 w-5" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-stone-900">{order.deliveryPartner.name}</h5>
                  <p className="text-[11px] text-stone-500">
                    {order.deliveryPartner.vehicleType} • {order.deliveryPartner.vehicleNumber}
                  </p>
                </div>
              </div>

              <a
                href={`tel:${order.deliveryPartner.phone}`}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-stone-200 hover:border-emerald-500 text-stone-700 hover:text-emerald-700 rounded-lg text-xs font-bold transition-colors"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Call Rider</span>
              </a>
            </div>
          )}

          {/* Items Summary & Digital Invoice */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400 block">
              Ordered Items ({order.items.length})
            </span>

            <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden">
              {order.items.map((item) => (
                <div key={item.productId} className="p-3 flex items-center justify-between text-xs bg-white">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-10 w-10 object-cover rounded-lg border border-stone-200 shrink-0"
                    />
                    <div>
                      <p className="font-bold text-stone-900 line-clamp-1">{item.name}</p>
                      <p className="text-[11px] text-stone-500">
                        {item.sellingUnit} • Qty: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-black text-stone-900">₹{item.total}</span>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-1 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Items Subtotal</span>
                <span>₹{order.subtotal}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Delivery Fee</span>
                <span>{order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Packaging & Seal Fee</span>
                <span>₹{order.packagingFee}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Discount ({order.couponCode})</span>
                  <span>- ₹{order.discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-stone-900 border-t border-stone-200 pt-1.5 text-sm">
                <span>Total Paid ({order.paymentMethod})</span>
                <span className="text-emerald-700">₹{order.finalTotal}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions: Cancel / Reorder */}
        <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-between">
          {!isCancelled && !isDelivered ? (
            <button
              onClick={() => setIsCancelPromptOpen(true)}
              className="text-xs font-bold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
            >
              Cancel Order (Customer)
            </button>
          ) : (
            <div className="text-[11px] text-stone-500">
              Txn Ref: <strong className="font-mono">{order.paymentTxnId}</strong>
            </div>
          )}

          <button
            onClick={handleReorder}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reorder Items</span>
          </button>
        </div>
      </div>

      {/* Dedicated Customer Cancellation Reason Modal */}
      {isCancelPromptOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-stone-950/70 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-stone-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-600" />
                <h4 className="font-extrabold text-sm text-stone-900">Cancel Order #{order.id}?</h4>
              </div>
              <button onClick={() => setIsCancelPromptOpen(false)} className="text-stone-400 hover:text-stone-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-stone-600">
              Are you sure you want to cancel this order? Stock will be immediately restored to the store catalog and your refund will be processed.
            </p>

            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1.5">
                Select Reason for Cancellation:
              </label>
              <select
                value={customerCancelReason}
                onChange={(e) => setCustomerCancelReason(e.target.value)}
                className="w-full text-xs p-2.5 border border-stone-300 rounded-xl outline-none bg-white font-medium"
              >
                <option value="Ordered by mistake">Ordered by mistake</option>
                <option value="Need to change delivery address">Need to change delivery address</option>
                <option value="Delivery time takes longer than expected">Delivery time takes longer than expected</option>
                <option value="Forgot to add required items to basket">Forgot to add required items to basket</option>
                <option value="Other reason">Other reason</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
              <button
                onClick={() => setIsCancelPromptOpen(false)}
                className="px-4 py-2 border border-stone-300 text-stone-700 rounded-xl text-xs font-bold hover:bg-stone-50"
              >
                Keep Order
              </button>
              <button
                disabled={cancelling}
                onClick={handleConfirmCustomerCancel}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md transition-colors"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
