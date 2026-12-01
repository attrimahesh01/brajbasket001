import React from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { Plus, Minus, Heart, ShieldCheck, Clock, Eye, AlertCircle } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    cart,
    addToCart,
    updateCartQuantity,
    setActiveProductModal,
    wishlist,
    toggleWishlist,
    language,
    selectedStore,
  } = useApp();

  const cartItem = cart.find((item) => item.product.id === product.id);
  const currentQuantity = cartItem ? cartItem.quantity : 0;
  const isWishlisted = wishlist.includes(product.id);

  const discountPercent = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  return (
    <div className="group relative bg-white rounded-2xl border border-stone-200/90 hover:border-emerald-500/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden">
      {/* Top Image & Badges Container */}
      <div className="relative aspect-square w-full bg-stone-50 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2.5 right-2.5 p-1.5 rounded-full backdrop-blur-md transition-all ${
            isWishlisted
              ? 'bg-rose-50 text-rose-500 shadow-md'
              : 'bg-white/80 hover:bg-white text-stone-400 hover:text-stone-700'
          }`}
          title="Save to Wishlist"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-emerald-600 text-white font-black text-[10px] px-2 py-0.5 rounded-md shadow-xs uppercase tracking-wider">
            {discountPercent}% OFF
          </span>
        )}

        {/* Packaging Seal guarantee tag */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between pointer-events-none">
          <span className="inline-flex items-center gap-1 bg-stone-900/80 backdrop-blur-md text-emerald-300 text-[10px] font-semibold px-2 py-0.5 rounded-md truncate max-w-[85%]">
            <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-400" />
            <span className="truncate">{product.packagingType}</span>
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setActiveProductModal(product);
            }}
            className="pointer-events-auto bg-white/90 hover:bg-white text-stone-700 p-1 rounded-md shadow-xs transition-colors"
            title="Quick view product specs"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Product Content */}
      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <div>
          {/* Brand & Expiry Date row */}
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-500 mb-1">
            <span className="uppercase tracking-wider font-bold text-stone-700">{product.brand}</span>
            <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">
              Exp: {product.expiryDate}
            </span>
          </div>

          {/* Title */}
          <h4
            onClick={() => setActiveProductModal(product)}
            className="text-xs sm:text-sm font-bold text-stone-900 line-clamp-2 hover:text-emerald-700 cursor-pointer transition-colors"
            title={product.name}
          >
            {language === 'hi' ? product.hindiName : product.name}
          </h4>

          {/* Selling Unit & Batch */}
          <p className="text-[11px] text-stone-500 mt-0.5">
            {product.sellingUnit} • Batch {product.batchNumber}
          </p>
        </div>

        {/* Pricing and Cart Actions */}
        <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-black text-stone-900">₹{product.price}</span>
              {product.mrp > product.price && (
                <span className="text-xs text-stone-400 line-through">₹{product.mrp}</span>
              )}
            </div>
            {product.stock <= 10 && product.stock > 0 && (
              <span className="text-[10px] font-bold text-amber-600 block">
                Only {product.stock} left in stock
              </span>
            )}
            {product.stock === 0 && (
              <span className="text-[10px] font-bold text-rose-600 block">Out of Stock</span>
            )}
          </div>

          {/* Add to Basket Action */}
          <div>
            {currentQuantity === 0 ? (
              <button
                disabled={product.stock === 0}
                onClick={() => addToCart(product, 1)}
                className={`flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-bold transition-all ${
                  product.stock === 0
                    ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:scale-[1.02] cursor-pointer'
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{language === 'hi' ? 'जोड़ें' : 'ADD'}</span>
              </button>
            ) : (
              <div className="flex items-center bg-emerald-600 text-white rounded-xl overflow-hidden shadow-xs">
                <button
                  onClick={() => updateCartQuantity(product.id, currentQuantity - 1)}
                  className="px-2 py-1.5 hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="px-2 text-xs font-black min-w-[20px] text-center">
                  {currentQuantity}
                </span>
                <button
                  onClick={() => updateCartQuantity(product.id, currentQuantity + 1)}
                  className="px-2 py-1.5 hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
