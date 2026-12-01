import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  MapPin,
  Search,
  ShoppingBag,
  Sparkles,
  Globe,
  Clock,
  ShieldCheck,
  Package,
  Layers,
  ChevronDown,
  X,
  Truck,
  Store,
  Shield,
  Heart,
} from 'lucide-react';
import { UserRole } from '../types';

export const Navbar: React.FC = () => {
  const {
    t,
    language,
    setLanguage,
    userRole,
    setUserRole,
    currentLocation,
    setIsLocationModalOpen,
    searchQuery,
    setSearchQuery,
    cart,
    cartSubtotal,
    setIsCartDrawerOpen,
    setIsAiModalOpen,
    setIsOrderTrackingModalOpen,
    activeOrder,
    activeStoreEligibility,
    products,
    setSelectedCategory,
    setSelectedSubcategory,
    wishlist,
  } = useApp();

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Search autocomplete suggestions
  const searchSuggestions = searchQuery.trim().length > 1
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.hindiName.includes(searchQuery) ||
            p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.subcategory.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

  const handleSelectSuggestion = (prodName: string, subcat: string) => {
    setSearchQuery(prodName);
    setSelectedSubcategory(subcat);
    setIsSearchFocused(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
      {/* Top micro bar for 5km notice & guarantees */}
      <div className="bg-emerald-800 text-emerald-50 px-4 py-1.5 text-xs font-medium flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 bg-emerald-700/80 px-2 py-0.5 rounded-full font-semibold text-[11px] tracking-wide uppercase">
            <ShieldCheck className="h-3 w-3 text-emerald-300" />
            Strict 5 KM Delivery Radius
          </span>
          <span className="hidden sm:inline text-emerald-200">
            {t.onlyPackagedNotice}
          </span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-emerald-300" />
            20-30 Mins Express
          </span>
          <span className="flex items-center gap-1">
            <Package className="h-3 w-3 text-emerald-300" />
            100% Sealed & Expiry Checked
          </span>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between gap-3 sm:gap-6">
          {/* Brand Logo & Location */}
          <div className="flex items-center gap-3 sm:gap-6 shrink-0">
            <div
              onClick={() => {
                setUserRole('customer');
                setSelectedCategory('All');
                setSelectedSubcategory('All');
                setSearchQuery('');
              }}
              className="cursor-pointer group flex items-center gap-2.5"
            >
              <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-2xl bg-gradient-to-tr from-emerald-700 via-emerald-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-emerald-700/20 group-hover:scale-105 transition-transform">
                <ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xl sm:text-2xl text-emerald-950 tracking-tight font-serif">
                    {language === 'hi' ? 'बृज बास्केट' : 'Brij Basket'}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-md border border-amber-300">
                    Mathura
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 font-medium hidden sm:block">
                  {language === 'hi' ? 'स्थानीय सीलबंद सामान, सीधे आपके द्वार' : 'Hyperlocal Packaged Essentials'}
                </p>
              </div>
            </div>

            {/* Location Selector Button with 5km eligibility indicator */}
            <button
              onClick={() => setIsLocationModalOpen(true)}
              className="flex items-center gap-2 bg-stone-100 hover:bg-stone-200/80 px-3 py-1.5 rounded-xl text-left border border-stone-200 transition-colors"
              title="Click to select location in Mathura"
            >
              <MapPin className={`h-4 w-4 shrink-0 ${activeStoreEligibility?.isEligible ? 'text-emerald-600' : 'text-rose-500'}`} />
              <div className="max-w-[130px] sm:max-w-[170px] truncate">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-stone-800 truncate">
                    {language === 'hi' ? currentLocation.nameHi : currentLocation.name}
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${
                      activeStoreEligibility?.isEligible ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                  />
                </div>
                <span className="text-[10px] text-stone-500 block truncate">
                  {activeStoreEligibility
                    ? activeStoreEligibility.isEligible
                      ? `${activeStoreEligibility.distanceKm} km • ~${activeStoreEligibility.estimatedTimeMin}m delivery`
                      : 'Outside 5km Radius'
                    : 'Select Mathura Locality'}
                </span>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-stone-400 shrink-0" />
            </button>
          </div>

          {/* Search Bar with Autocomplete Dropdown */}
          <div className="relative flex-1 max-w-xl hidden md:block">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 h-4 w-4 text-stone-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                placeholder={t.searchPlaceholder}
                className="w-full bg-stone-100/90 hover:bg-stone-100 focus:bg-white text-stone-900 placeholder:text-stone-400 text-sm pl-10 pr-9 py-2.5 rounded-xl border border-stone-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 text-stone-400 hover:text-stone-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Suggestions Overlay */}
            {isSearchFocused && searchSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl shadow-xl border border-stone-200 overflow-hidden z-50">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-stone-400 uppercase tracking-wider bg-stone-50 border-b border-stone-100">
                  Packaged Products Matching
                </div>
                {searchSuggestions.map((prod) => (
                  <div
                    key={prod.id}
                    onMouseDown={() => handleSelectSuggestion(prod.name, prod.subcategory)}
                    className="flex items-center justify-between px-3 py-2.5 hover:bg-emerald-50/70 cursor-pointer border-b border-stone-50 last:border-b-0"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="h-9 w-9 object-cover rounded-lg border border-stone-200"
                      />
                      <div>
                        <p className="text-xs font-semibold text-stone-800 line-clamp-1">{prod.name}</p>
                        <p className="text-[11px] text-stone-500">{prod.brand} • {prod.sellingUnit}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-700">₹{prod.price}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons: AI Assistant, Language, Role Switcher, Orders, Basket */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* AI Assistant Button */}
            <button
              onClick={() => setIsAiModalOpen(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white px-3 py-2 rounded-xl text-xs font-bold shadow-md shadow-emerald-700/20 transition-all hover:scale-[1.02] cursor-pointer"
              title="Chat with Brij AI Shopping Assistant"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300 animate-pulse" />
              <span className="hidden sm:inline">Brij AI</span>
            </button>

            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-2 rounded-xl border border-stone-200 hover:bg-stone-100 text-stone-700 transition-colors"
              title="Toggle Hindi / English"
            >
              <Globe className="h-3.5 w-3.5 text-stone-500" />
              <span>{language === 'en' ? 'हिन्दी' : 'ENG'}</span>
            </button>

            {/* Role Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-2 rounded-xl border transition-all ${
                  userRole === 'customer'
                    ? 'bg-stone-100 border-stone-200 text-stone-800'
                    : userRole === 'seller'
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : userRole === 'delivery'
                    ? 'bg-blue-50 border-blue-300 text-blue-900'
                    : 'bg-purple-50 border-purple-300 text-purple-900'
                }`}
              >
                {userRole === 'customer' && <ShoppingBag className="h-3.5 w-3.5 text-emerald-600" />}
                {userRole === 'seller' && <Store className="h-3.5 w-3.5 text-amber-600" />}
                {userRole === 'delivery' && <Truck className="h-3.5 w-3.5 text-blue-600" />}
                {userRole === 'admin' && <Shield className="h-3.5 w-3.5 text-purple-600" />}
                <span className="hidden md:inline capitalize">{userRole}</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>

              {isRoleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-stone-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider border-b border-stone-100">
                    Switch App Role
                  </div>
                  <button
                    onClick={() => {
                      setUserRole('customer');
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-left hover:bg-stone-50 ${
                      userRole === 'customer' ? 'text-emerald-700 bg-emerald-50/50' : 'text-stone-700'
                    }`}
                  >
                    <ShoppingBag className="h-4 w-4 text-emerald-600" />
                    <div>
                      <p>Customer Storefront</p>
                      <span className="text-[10px] text-stone-400">Shop packaged essentials</span>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setUserRole('seller');
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-left hover:bg-stone-50 ${
                      userRole === 'seller' ? 'text-amber-700 bg-amber-50/50' : 'text-stone-700'
                    }`}
                  >
                    <Store className="h-4 w-4 text-amber-600" />
                    <div>
                      <p>Seller Merchant Portal</p>
                      <span className="text-[10px] text-stone-400">Inventory & order dispatch</span>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setUserRole('delivery');
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-left hover:bg-stone-50 ${
                      userRole === 'delivery' ? 'text-blue-700 bg-blue-50/50' : 'text-stone-700'
                    }`}
                  >
                    <Truck className="h-4 w-4 text-blue-600" />
                    <div>
                      <p>Delivery Partner App</p>
                      <span className="text-[10px] text-stone-400">Pickup, navigation & OTP</span>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setUserRole('admin');
                      setIsRoleDropdownOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-left hover:bg-stone-50 ${
                      userRole === 'admin' ? 'text-purple-700 bg-purple-50/50' : 'text-stone-700'
                    }`}
                  >
                    <Shield className="h-4 w-4 text-purple-600" />
                    <div>
                      <p>Marketplace Admin</p>
                      <span className="text-[10px] text-stone-400">Radius & platform rules</span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Track Orders Button */}
            <button
              onClick={() => setIsOrderTrackingModalOpen(true)}
              className="relative p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition-colors"
              title="Track Active Orders"
            >
              <Package className="h-5 w-5" />
              {activeOrder && activeOrder.orderStatus !== 'Delivered' && activeOrder.orderStatus !== 'Cancelled' && (
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-amber-500 rounded-full animate-ping" />
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartDrawerOpen(true)}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-emerald-700/20 transition-all hover:scale-[1.02]"
            >
              <div className="relative">
                <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />
                {totalCartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-400 text-stone-950 font-black text-[10px] h-4 w-4 rounded-full flex items-center justify-center border-2 border-emerald-600">
                    {totalCartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline">
                {cartSubtotal > 0 ? `₹${cartSubtotal}` : t.cart}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="mt-2.5 block md:hidden">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-stone-100 text-stone-900 placeholder:text-stone-400 text-xs pl-9 pr-8 py-2 rounded-xl border border-stone-200 outline-none focus:border-emerald-500"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 text-stone-400">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
