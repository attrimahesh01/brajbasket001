import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CartItem,
  Coupon,
  DeliveryAddress,
  DeliveryEligibilityResult,
  Language,
  MathuraLocation,
  Order,
  PlatformSettings,
  Product,
  Store,
  UserRole,
} from '../types';
import { api } from '../services/api';
import { MATHURA_LOCATIONS } from '../data/mockData';
import { translations } from '../data/translations';
import { evaluateStoreDeliveryEligibility } from '../utils/distance';

interface AppContextType {
  // Localization & Role
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations['en'];
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;

  // Settings
  settings: PlatformSettings;
  updateSettings: (newSettings: Partial<PlatformSettings>) => Promise<void>;

  // Location & 5km Hyperlocal Engine
  currentLocation: MathuraLocation;
  setCurrentLocation: (loc: MathuraLocation) => void;
  userAddress: DeliveryAddress;
  setUserAddress: (addr: DeliveryAddress) => void;
  stores: Store[];
  eligibleStores: Store[];
  selectedStore: Store | null;
  setSelectedStore: (store: Store | null) => void;
  activeStoreEligibility: DeliveryEligibilityResult | null;
  refreshStores: () => Promise<void>;
  updateStoreLocation: (
    storeId: string,
    updates: Partial<Store>
  ) => Promise<{ success: boolean; error?: string }>;

  // Catalog & Product Management
  products: Product[];
  refreshProducts: () => Promise<void>;
  addProduct: (product: Partial<Product>) => Promise<{ success: boolean; error?: string }>;
  editProduct: (id: string, updates: Partial<Product>) => Promise<{ success: boolean; error?: string }>;
  deleteProduct: (id: string, storeId?: string) => Promise<{ success: boolean; error?: string }>;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  selectedSubcategory: string;
  setSelectedSubcategory: (sub: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartStore: Store | null;
  cartSubtotal: number;
  cartDeliveryFee: number;
  cartPackagingFee: number;
  cartDiscount: number;
  cartFinalTotal: number;
  appliedCoupon: Coupon | null;
  applyCouponCode: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;

  // Orders & Cancellation
  orders: Order[];
  activeOrder: Order | null;
  setActiveOrder: (order: Order | null) => void;
  createOrder: (payload: any) => Promise<{ success: boolean; order?: Order; error?: string }>;
  cancelOrder: (
    orderId: string,
    cancelledBy?: 'customer' | 'seller' | 'admin',
    reason?: string,
    storeId?: string
  ) => Promise<{ success: boolean; error?: string }>;
  verifyDeliveryOtp: (orderId: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  refreshOrders: () => Promise<void>;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;

  // UI Modals
  isLocationModalOpen: boolean;
  setIsLocationModalOpen: (open: boolean) => void;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  isCheckoutModalOpen: boolean;
  setIsCheckoutModalOpen: (open: boolean) => void;
  isOrderTrackingModalOpen: boolean;
  setIsOrderTrackingModalOpen: (open: boolean) => void;
  isAiModalOpen: boolean;
  setIsAiModalOpen: (open: boolean) => void;
  activeProductModal: Product | null;
  setActiveProductModal: (prod: Product | null) => void;

  // Toast notifications
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [userRole, setUserRole] = useState<UserRole>('customer');
  const [settings, setSettings] = useState<PlatformSettings>({
    serviceRadiusKm: 5.0,
    minOrderValue: 99,
    baseDeliveryFee: 20,
    freeDeliveryThreshold: 399,
    packagingFee: 5,
    platformCommissionRate: 8,
    allowCOD: true,
  });

  // Default Reference Location: G.L. Bajaj Group of Institutions, Mathura (27.6472, 77.5517)
  const [currentLocation, setCurrentLocation] = useState<MathuraLocation>(MATHURA_LOCATIONS[0]);
  const [userAddress, setUserAddress] = useState<DeliveryAddress>({
    id: 'addr-gl-bajaj-default',
    label: 'Home',
    recipientName: 'Aditya Sharma',
    phone: '+91 98370 12345',
    flatNumber: 'Academic Block 1 / Student Hostel 3',
    streetName: 'NH-19 Mathura-Delhi Road, Akbarpur',
    locality: 'G.L. Bajaj Group of Institutions',
    landmark: 'Opposite Academic Complex, GL Bajaj Campus',
    city: 'Mathura',
    pincode: '281406',
    lat: MATHURA_LOCATIONS[0].lat,
    lng: MATHURA_LOCATIONS[0].lng,
    isDefault: true,
  });

  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);

  // Search & Filter state
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Modals
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isOrderTrackingModalOpen, setIsOrderTrackingModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [activeProductModal, setActiveProductModal] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync userAddress coordinates when currentLocation changes
  useEffect(() => {
    setUserAddress((prev) => ({
      ...prev,
      locality: currentLocation.name,
      landmark: currentLocation.landmark,
      lat: currentLocation.lat,
      lng: currentLocation.lng,
      pincode: currentLocation.pincode,
    }));
  }, [currentLocation]);

  // Load initial data
  useEffect(() => {
    const initData = async () => {
      const [fetchedSettings, fetchedStores, fetchedProducts, fetchedCoupons, fetchedOrders] = await Promise.all([
        api.getSettings(),
        api.getStores(userAddress.lat, userAddress.lng),
        api.getProducts(),
        api.getCoupons(),
        api.getOrders(),
      ]);
      setSettings(fetchedSettings);
      setStores(fetchedStores);
      if (fetchedStores.length > 0) setSelectedStore(fetchedStores[0]);
      setProducts(fetchedProducts);
      setCoupons(fetchedCoupons);
      setOrders(fetchedOrders);
      if (fetchedOrders.length > 0) setActiveOrder(fetchedOrders[0]);
    };
    initData();
  }, []);

  const refreshStores = async () => {
    const fetched = await api.getStores(userAddress.lat, userAddress.lng);
    setStores(fetched);
  };

  const refreshProducts = async () => {
    const fetched = await api.getProducts();
    setProducts(fetched);
  };

  const refreshOrders = async () => {
    const fetched = await api.getOrders();
    setOrders(fetched);
  };

  const updateSettings = async (newSettings: Partial<PlatformSettings>) => {
    const res = await api.updateSettings(newSettings);
    if (res.success) {
      setSettings(res.settings);
      showToast(`Marketplace radius updated to ${res.settings.serviceRadiusKm} km`);
      refreshStores();
    }
  };

  // Update seller store location & address
  const updateStoreLocation = async (storeId: string, updates: Partial<Store>) => {
    const res = await api.updateStore(storeId, updates);
    if (res.success && res.store) {
      setStores((prev) => prev.map((s) => (s.id === storeId ? { ...s, ...res.store! } : s)));
      if (selectedStore?.id === storeId) {
        setSelectedStore((prev) => (prev ? { ...prev, ...res.store! } : res.store!));
      }
      showToast('Shop address and pinned coordinates updated!');
      return { success: true };
    }
    return { success: false, error: res.error || 'Failed to update shop' };
  };

  // Compute eligible stores strictly within configured radius (default 5 km)
  const eligibleStores = stores.filter((store) => {
    const eligibility = evaluateStoreDeliveryEligibility(
      store,
      userAddress.lat,
      userAddress.lng,
      settings.serviceRadiusKm,
      0,
      settings.freeDeliveryThreshold
    );
    return eligibility.isEligible;
  });

  // Active store delivery eligibility
  const activeStore = selectedStore || eligibleStores[0] || stores[0] || null;
  const activeStoreEligibility: DeliveryEligibilityResult | null = activeStore
    ? evaluateStoreDeliveryEligibility(
        activeStore,
        userAddress.lat,
        userAddress.lng,
        settings.serviceRadiusKm,
        cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
        settings.freeDeliveryThreshold
      )
    : null;

  // Single Store Cart Enforcement
  const cartStore = cart.length > 0 ? stores.find((s) => s.id === cart[0].product.storeId) || null : null;

  const addToCart = (product: Product, quantity = 1) => {
    // If cart already has items from another store, prompt user
    if (cart.length > 0 && cart[0].product.storeId !== product.storeId) {
      const confirmSwitch = window.confirm(
        `Your basket currently contains items from "${cart[0].product.storeName}". Starting a new basket from "${product.storeName}" will clear previous items. Do you wish to continue?`
      );
      if (!confirmSwitch) return;
      setCart([{ product, quantity }]);
      setAppliedCoupon(null);
      showToast(`Basket started with items from ${product.storeName}`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (newQty > product.stock) {
          showToast(`Cannot add more. Only ${product.stock} units available in stock!`);
          return prev;
        }
        return prev.map((item) => (item.product.id === product.id ? { ...item, quantity: newQty } : item));
      }
      return [...prev, { product, quantity }];
    });

    showToast(`Added ${product.name.slice(0, 24)}... to basket`);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id === productId) {
          if (quantity > item.product.stock) {
            showToast(`Only ${item.product.stock} units available in stock!`);
            return item;
          }
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  // Cart calculations
  const cartSubtotal = cart.reduce((sum, it) => sum + it.product.price * it.quantity, 0);

  const cartDistance = cartStore
    ? evaluateStoreDeliveryEligibility(
        cartStore,
        userAddress.lat,
        userAddress.lng,
        settings.serviceRadiusKm,
        cartSubtotal,
        settings.freeDeliveryThreshold
      ).distanceKm
    : 0;

  let cartDeliveryFee = 0;
  if (cartSubtotal > 0) {
    if (cartSubtotal >= settings.freeDeliveryThreshold) {
      cartDeliveryFee = 0;
    } else if (cartDistance <= 2.0) {
      cartDeliveryFee = 15;
    } else {
      cartDeliveryFee = 25;
    }
  }

  const cartPackagingFee = cart.length > 0 ? settings.packagingFee : 0;

  let cartDiscount = 0;
  if (appliedCoupon && cartSubtotal >= appliedCoupon.minOrder) {
    if (appliedCoupon.discountType === 'flat') {
      cartDiscount = appliedCoupon.value;
    } else if (appliedCoupon.discountType === 'percentage') {
      cartDiscount = Math.round((cartSubtotal * appliedCoupon.value) / 100);
      if (appliedCoupon.maxDiscount) cartDiscount = Math.min(cartDiscount, appliedCoupon.maxDiscount);
    }
  }

  const cartFinalTotal = Math.max(0, cartSubtotal + cartDeliveryFee + cartPackagingFee - cartDiscount);

  const applyCouponCode = async (code: string): Promise<{ success: boolean; message: string }> => {
    const res = await api.applyCoupon(code, cartSubtotal);
    if (res.valid) {
      const found = coupons.find((c) => c.code.toUpperCase() === code.trim().toUpperCase());
      if (found) {
        setAppliedCoupon(found);
        showToast(`Coupon ${found.code} applied! Saved ₹${res.discount}`);
        return { success: true, message: `Coupon applied: Saved ₹${res.discount}` };
      }
    }
    return { success: false, message: res.error || 'Invalid or ineligible coupon code' };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed');
  };

  // Wishlist toggle
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const updated = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return updated;
    });
  };

  // Product Management Methods
  const addProduct = async (payload: Partial<Product>) => {
    const res = await api.addProduct(payload);
    if (res.success && res.product) {
      await refreshProducts();
      showToast(`Product "${res.product.name}" added successfully!`);
      return { success: true };
    }
    return { success: false, error: res.error || 'Failed to add product' };
  };

  const editProduct = async (id: string, updates: Partial<Product>) => {
    const res = await api.updateProduct(id, updates);
    if (res.success && res.product) {
      await refreshProducts();
      showToast(`Product "${res.product.name}" updated successfully!`);
      return { success: true };
    }
    return { success: false, error: res.error || 'Failed to update product' };
  };

  const deleteProduct = async (id: string, storeId?: string) => {
    const res = await api.deleteProduct(id, storeId);
    if (res.success) {
      await refreshProducts();
      showToast(res.message || 'Product deleted successfully!');
      return { success: true };
    }
    return { success: false, error: res.error || 'Failed to delete product' };
  };

  // Order Actions
  const createOrder = async (orderPayload: any) => {
    const res = await api.createOrder(orderPayload);
    if (res.success && res.order) {
      setOrders((prev) => [res.order!, ...prev]);
      setActiveOrder(res.order);
      clearCart();
      await refreshProducts();
      return { success: true, order: res.order };
    }
    return { success: false, error: res.error || 'Failed to place order' };
  };

  const cancelOrder = async (
    orderId: string,
    cancelledBy: 'customer' | 'seller' | 'admin' = 'customer',
    reason = 'Order cancelled by user',
    storeId?: string
  ) => {
    const res = await api.cancelOrder(orderId, cancelledBy, reason, storeId);
    if (res.success && res.order) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order! : o)));
      if (activeOrder?.id === orderId) setActiveOrder(res.order);
      showToast(
        `Order #${orderId} cancelled by ${cancelledBy}. Inventory restored to catalog!`
      );
      await refreshProducts();
      await refreshOrders();
      return { success: true };
    }
    return { success: false, error: res.error || 'Failed to cancel order' };
  };

  const verifyDeliveryOtp = async (orderId: string, otp: string) => {
    const res = await api.verifyDeliveryOtp(orderId, otp);
    if (res.success && res.order) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order! : o)));
      if (activeOrder?.id === orderId) setActiveOrder(res.order);
      showToast('Delivery verified with OTP! Order completed.');
      return { success: true };
    }
    return { success: false, error: res.error || 'Invalid OTP' };
  };

  const t = translations[language];

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        userRole,
        setUserRole,
        settings,
        updateSettings,
        currentLocation,
        setCurrentLocation,
        userAddress,
        setUserAddress,
        stores,
        eligibleStores,
        selectedStore,
        setSelectedStore,
        activeStoreEligibility,
        refreshStores,
        updateStoreLocation,
        products,
        refreshProducts,
        addProduct,
        editProduct,
        deleteProduct,
        selectedCategory,
        setSelectedCategory,
        selectedSubcategory,
        setSelectedSubcategory,
        searchQuery,
        setSearchQuery,
        cart,
        addToCart,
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
        orders,
        activeOrder,
        setActiveOrder,
        createOrder,
        cancelOrder,
        verifyDeliveryOtp,
        refreshOrders,
        wishlist,
        toggleWishlist,
        isLocationModalOpen,
        setIsLocationModalOpen,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        isCheckoutModalOpen,
        setIsCheckoutModalOpen,
        isOrderTrackingModalOpen,
        setIsOrderTrackingModalOpen,
        isAiModalOpen,
        setIsAiModalOpen,
        activeProductModal,
        setActiveProductModal,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
