import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { PromoBanners } from './components/PromoBanners';
import { CategoryFilterBar } from './components/CategoryFilterBar';
import { ProductCard } from './components/ProductCard';
import { LocationPickerModal } from './components/LocationPickerModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { AIShoppingAssistant } from './components/AIShoppingAssistant';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SellerDashboard } from './components/SellerDashboard';
import { DeliveryPartnerApp } from './components/DeliveryPartnerApp';
import { AdminDashboard } from './components/AdminDashboard';
import { Toast } from './components/Toast';
import {
  MapPin,
  ShieldCheck,
  Clock,
  Sparkles,
  ShoppingBag,
  Store,
  ArrowRight,
  Filter,
  CheckCircle2,
  Package,
} from 'lucide-react';

const CustomerStorefront: React.FC = () => {
  const {
    products,
    selectedCategory,
    selectedSubcategory,
    searchQuery,
    stores,
    selectedStore,
    setSelectedStore,
    currentLocation,
    activeStoreEligibility,
    setIsLocationModalOpen,
    setIsCartDrawerOpen,
    setIsAiModalOpen,
    cart,
    cartSubtotal,
    language,
    t,
  } = useApp();

  // Filter products by search, category, subcategory
  const filteredProducts = products.filter((p) => {
    // If store selected, filter by that store or show all verified 5km products
    if (selectedStore && p.storeId !== selectedStore.id) {
      return false;
    }

    if (selectedCategory !== 'All' && p.category !== selectedCategory) {
      return false;
    }

    if (selectedSubcategory !== 'All' && p.subcategory !== selectedSubcategory) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        p.name.toLowerCase().includes(q) ||
        p.hindiName.includes(searchQuery) ||
        p.brand.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-stone-50 pb-24">
      {/* 5 KM Location Service Status Bar */}
      <div className="bg-white border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-stone-600">
              Delivering to <strong className="text-stone-900 font-bold">{currentLocation.name}</strong>, Mathura
            </span>
            <button
              onClick={() => setIsLocationModalOpen(true)}
              className="text-emerald-700 font-bold hover:underline ml-1"
            >
              Change
            </button>
          </div>

          <div className="flex items-center gap-3">
            {activeStoreEligibility && (
              <span
                className={`font-semibold px-2.5 py-0.5 rounded-full ${
                  activeStoreEligibility.isEligible
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {activeStoreEligibility.isEligible
                  ? `Within 5 KM Radius (${activeStoreEligibility.distanceKm} km away)`
                  : `Outside 5 KM Service Limit (${activeStoreEligibility.distanceKm} km)`}
              </span>
            )}
            <span className="hidden md:inline text-stone-400">•</span>
            <span className="hidden md:inline text-stone-500 font-medium">
              Free Delivery on orders above ₹399
            </span>
          </div>
        </div>
      </div>

      {/* Promotional Banners */}
      <PromoBanners />

      {/* Category & Subcategory Filter Bar */}
      <CategoryFilterBar />

      {/* Mathura Neighborhood Stores Selector */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-emerald-600" />
            <h3 className="font-extrabold text-sm sm:text-base text-stone-900">
              Verified Shops near G.L. Bajaj Group of Institutions, Mathura
            </h3>
          </div>
          <span className="text-xs text-stone-500 font-medium">5 KM Strict Delivery Radius</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {stores.map((s) => {
            const isSelected = selectedStore?.id === s.id;
            return (
              <div
                key={s.id}
                onClick={() => setSelectedStore(s)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                  isSelected
                    ? 'bg-emerald-50/70 border-emerald-500 shadow-sm ring-2 ring-emerald-500/20'
                    : 'bg-white border-stone-200/90 hover:border-stone-300 hover:bg-stone-50/50'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-bold text-xs text-stone-900 truncate">{s.name}</p>
                  <p className="text-[11px] text-stone-500 truncate">{s.locality}</p>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-1.5 py-0.2 rounded mt-1 inline-block">
                    ★ {s.rating} • 25 Mins
                  </span>
                </div>
                {isSelected && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 ml-2" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Catalog Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-stone-900">
              {searchQuery
                ? `Results for "${searchQuery}"`
                : selectedSubcategory !== 'All'
                ? selectedSubcategory
                : selectedCategory !== 'All'
                ? selectedCategory
                : 'Packaged Foods & Daily Hygiene Essentials'}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Showing {filteredProducts.length} factory-sealed branded products available for instant dispatch
            </p>
          </div>

          <span className="text-xs font-semibold text-stone-600 bg-white px-3 py-1.5 rounded-xl border border-stone-200 shadow-2xs">
            100% Sealed & Expiry Verified
          </span>
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-stone-400 space-y-3">
            <Package className="h-12 w-12 text-stone-300 mx-auto" />
            <h4 className="font-bold text-stone-700 text-sm">No packaged items match your filter</h4>
            <p className="text-xs text-stone-400">
              Try searching for "Maggi", "Aloo Bhujia", "Tata Salt", or "Dettol Soap".
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      {/* Floating Sticky Mobile Basket Bar */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-30 sm:hidden">
          <div
            onClick={() => setIsCartDrawerOpen(true)}
            className="bg-emerald-700 text-white p-3.5 rounded-2xl shadow-xl flex items-center justify-between cursor-pointer animate-in slide-in-from-bottom-4"
          >
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-emerald-800 flex items-center justify-center font-black text-xs text-amber-300">
                {totalCartCount}
              </div>
              <div>
                <p className="text-xs font-bold leading-tight">View Basket</p>
                <span className="text-[10px] text-emerald-200">₹{cartSubtotal} Total</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold bg-emerald-600 px-3 py-1.5 rounded-xl">
              <span>Checkout</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>
      )}

      {/* Floating AI Assistant Bubble */}
      <button
        onClick={() => setIsAiModalOpen(true)}
        className="fixed bottom-6 right-6 z-30 hidden sm:flex items-center gap-2.5 bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-800 hover:from-emerald-700 hover:to-teal-900 text-white px-4 py-3 rounded-full shadow-2xl transition-all hover:scale-105 cursor-pointer border border-emerald-400/30 group"
        title="Chat with Brij AI Shopping Assistant"
      >
        <Sparkles className="h-5 w-5 text-amber-300 group-hover:rotate-12 transition-transform" />
        <div className="text-left">
          <span className="text-xs font-extrabold block leading-tight">Ask Brij AI</span>
          <span className="text-[10px] text-emerald-200 font-medium">Bilingual Grocery Guide</span>
        </div>
      </button>
    </div>
  );
};

const MainApp: React.FC = () => {
  const { userRole } = useApp();

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900 antialiased selection:bg-emerald-200">
      <Navbar />

      {/* Role View Routing */}
      {userRole === 'customer' && <CustomerStorefront />}
      {userRole === 'seller' && <SellerDashboard />}
      {userRole === 'delivery' && <DeliveryPartnerApp />}
      {userRole === 'admin' && <AdminDashboard />}

      {/* Application Modals */}
      <LocationPickerModal />
      <CartDrawer />
      <CheckoutModal />
      <OrderTrackingModal />
      <AIShoppingAssistant />
      <ProductDetailModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
