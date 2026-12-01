import React from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  ShieldCheck,
  Calendar,
  Barcode,
  Layers,
  Thermometer,
  Plus,
  Minus,
  Store,
  MapPin,
  CheckCircle2,
} from 'lucide-react';

export const ProductDetailModal: React.FC = () => {
  const {
    activeProductModal,
    setActiveProductModal,
    cart,
    addToCart,
    updateCartQuantity,
    language,
    selectedStore,
    currentLocation,
  } = useApp();

  if (!activeProductModal) return null;

  const product = activeProductModal;
  const cartItem = cart.find((item) => item.product.id === product.id);
  const currentQuantity = cartItem ? cartItem.quantity : 0;

  const discountPercent = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">
              100% Sealed Packaged Product Verification
            </span>
          </div>
          <button
            onClick={() => setActiveProductModal(null)}
            className="text-stone-400 hover:text-stone-600 p-1 rounded-lg hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-stone-100 border border-stone-200">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {discountPercent > 0 && (
                <span className="absolute top-3 left-3 bg-emerald-600 text-white font-black text-xs px-2.5 py-1 rounded-md shadow-xs">
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Info */}
            <div className="space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  {product.brand}
                </span>
                <h3 className="text-lg font-black text-stone-900 mt-1.5 leading-snug">
                  {product.name}
                </h3>
                {language === 'hi' && (
                  <p className="text-sm font-semibold text-stone-600 mt-0.5">{product.hindiName}</p>
                )}
                <p className="text-xs text-stone-500 mt-1">
                  Selling Pack: <strong className="text-stone-800">{product.sellingUnit}</strong>
                </p>
              </div>

              {/* Price & Stock */}
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-black text-stone-900">₹{product.price}</span>
                {product.mrp > product.price && (
                  <span className="text-sm text-stone-400 line-through">₹{product.mrp}</span>
                )}
                <span className="text-xs text-emerald-700 font-bold">
                  (Save ₹{product.mrp - product.price})
                </span>
              </div>

              {/* Add to Basket Action */}
              <div className="pt-2">
                {currentQuantity === 0 ? (
                  <button
                    disabled={product.stock === 0}
                    onClick={() => addToCart(product, 1)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add to Basket</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-2 rounded-xl">
                    <span className="text-xs font-bold text-emerald-900">In your basket:</span>
                    <div className="flex items-center bg-emerald-600 text-white rounded-lg">
                      <button
                        onClick={() => updateCartQuantity(product.id, currentQuantity - 1)}
                        className="px-3 py-1 hover:bg-emerald-700 transition-colors"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold">{currentQuantity}</span>
                      <button
                        onClick={() => updateCartQuantity(product.id, currentQuantity + 1)}
                        className="px-3 py-1 hover:bg-emerald-700 transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Store & Locality */}
              <div className="bg-stone-50 rounded-xl p-3 border border-stone-200/80 text-xs text-stone-600 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-stone-800">
                  <Store className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Fulfilled by: {product.storeName}</span>
                </div>
                <div className="flex items-center gap-1.5 text-stone-500">
                  <MapPin className="h-3.5 w-3.5 text-stone-400" />
                  <span>Delivering to {currentLocation.name} (Within 5 km radius)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Packaged Verification Specs */}
          <div className="border-t border-stone-200 pt-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-3">
              Packaging & Quality Specifications
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                <div className="flex items-center gap-1.5 text-stone-500 mb-1">
                  <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="font-semibold">Expiry Date</span>
                </div>
                <p className="font-bold text-stone-800">{product.expiryDate}</p>
              </div>

              <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                <div className="flex items-center gap-1.5 text-stone-500 mb-1">
                  <Layers className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="font-semibold">Batch No.</span>
                </div>
                <p className="font-mono font-bold text-stone-800">{product.batchNumber}</p>
              </div>

              <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                <div className="flex items-center gap-1.5 text-stone-500 mb-1">
                  <Barcode className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="font-semibold">Barcode / EAN</span>
                </div>
                <p className="font-mono font-bold text-stone-800 text-[11px] truncate">{product.barcode}</p>
              </div>

              <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                <div className="flex items-center gap-1.5 text-stone-500 mb-1">
                  <Thermometer className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="font-semibold">Storage</span>
                </div>
                <p className="font-bold text-stone-800 text-[11px] truncate">{product.storageInfo}</p>
              </div>
            </div>

            {/* Description & Guarantee */}
            <div className="mt-4 text-xs text-stone-600 leading-relaxed space-y-2">
              <p><strong>Description:</strong> {product.description}</p>
              <div className="flex items-center gap-2 text-emerald-800 font-semibold bg-emerald-50/70 p-2.5 rounded-lg border border-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>
                  Brij Basket Guarantee: Delivered in 100% factory tamper-evident seal. If seal is damaged or expiry is under 30 days, instant free replacement provided.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
