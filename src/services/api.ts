import {
  Coupon,
  DeliveryEligibilityResult,
  MathuraLocation,
  Order,
  OrderStatus,
  PlatformSettings,
  Product,
  Store,
} from '../types';

export const api = {
  async getSettings(): Promise<PlatformSettings> {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API error fetching settings, using local fallback', e);
    }
    const { INITIAL_SETTINGS } = await import('../data/mockData');
    return INITIAL_SETTINGS;
  },

  async updateSettings(settings: Partial<PlatformSettings>): Promise<{ success: boolean; settings: PlatformSettings }> {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API error updating settings', e);
    }
    const { INITIAL_SETTINGS } = await import('../data/mockData');
    return { success: true, settings: { ...INITIAL_SETTINGS, ...settings } };
  },

  async getLocations(): Promise<MathuraLocation[]> {
    try {
      const res = await fetch('/api/locations');
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API error fetching locations', e);
    }
    const { MATHURA_LOCATIONS } = await import('../data/mockData');
    return MATHURA_LOCATIONS;
  },

  async getStores(lat?: number, lng?: number): Promise<(Store & { distanceKm?: number; isEligible?: boolean })[]> {
    try {
      const url = lat && lng ? `/api/stores?lat=${lat}&lng=${lng}` : '/api/stores';
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API error fetching stores', e);
    }
    const { INITIAL_STORES } = await import('../data/mockData');
    return INITIAL_STORES;
  },

  async updateStore(storeId: string, updates: Partial<Store>): Promise<{ success: boolean; store?: Store; error?: string }> {
    try {
      const res = await fetch(`/api/seller/store/${storeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      return await res.json();
    } catch (e) {
      console.error('API error updating store', e);
      return { success: false, error: 'Failed to update store address' };
    }
  },

  async checkDelivery(
    storeId: string,
    lat: number,
    lng: number,
    subtotal: number = 0
  ): Promise<DeliveryEligibilityResult> {
    try {
      const res = await fetch('/api/delivery-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeId, lat, lng, subtotal }),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API error checking delivery', e);
    }
    const { INITIAL_STORES, INITIAL_SETTINGS } = await import('../data/mockData');
    const { evaluateStoreDeliveryEligibility } = await import('../utils/distance');
    const store = INITIAL_STORES.find((s) => s.id === storeId) || INITIAL_STORES[0];
    return evaluateStoreDeliveryEligibility(store, lat, lng, INITIAL_SETTINGS.serviceRadiusKm, subtotal);
  },

  async getProducts(params?: {
    category?: string;
    subcategory?: string;
    storeId?: string;
    search?: string;
    brand?: string;
  }): Promise<Product[]> {
    try {
      const query = new URLSearchParams();
      if (params?.category) query.set('category', params.category);
      if (params?.subcategory) query.set('subcategory', params.subcategory);
      if (params?.storeId) query.set('storeId', params.storeId);
      if (params?.search) query.set('search', params.search);
      if (params?.brand) query.set('brand', params.brand);

      const res = await fetch(`/api/products?${query.toString()}`);
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API error fetching products', e);
    }
    const { INITIAL_PRODUCTS } = await import('../data/mockData');
    return INITIAL_PRODUCTS;
  },

  async addProduct(productPayload: Partial<Product>): Promise<{ success: boolean; product?: Product; error?: string }> {
    try {
      const res = await fetch('/api/seller/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productPayload),
      });
      return await res.json();
    } catch (e) {
      console.error('API error adding product', e);
      return { success: false, error: 'Failed to add product to catalog' };
    }
  },

  async updateProduct(productId: string, updates: Partial<Product>): Promise<{ success: boolean; product?: Product; error?: string }> {
    try {
      const res = await fetch(`/api/seller/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      return await res.json();
    } catch (e) {
      console.error('API error updating product', e);
      return { success: false, error: 'Failed to update product' };
    }
  },

  async deleteProduct(productId: string, storeId?: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const url = storeId ? `/api/seller/products/${productId}?storeId=${storeId}` : `/api/seller/products/${productId}`;
      const res = await fetch(url, {
        method: 'DELETE',
      });
      return await res.json();
    } catch (e) {
      console.error('API error deleting product', e);
      return { success: false, error: 'Failed to delete product' };
    }
  },

  async getCoupons(): Promise<Coupon[]> {
    try {
      const res = await fetch('/api/coupons');
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API error fetching coupons', e);
    }
    const { INITIAL_COUPONS } = await import('../data/mockData');
    return INITIAL_COUPONS;
  },

  async applyCoupon(code: string, subtotal: number): Promise<{ valid: boolean; discount?: number; error?: string }> {
    try {
      const res = await fetch('/api/coupons/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      });
      return await res.json();
    } catch (e) {
      console.warn('API error applying coupon', e);
      return { valid: false, error: 'Could not validate coupon' };
    }
  },

  async getOrders(storeId?: string, phone?: string): Promise<Order[]> {
    try {
      const query = new URLSearchParams();
      if (storeId) query.set('storeId', storeId);
      if (phone) query.set('phone', phone);
      const res = await fetch(`/api/orders?${query.toString()}`);
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API error fetching orders', e);
    }
    const { INITIAL_ORDERS } = await import('../data/mockData');
    return INITIAL_ORDERS;
  },

  async createOrder(orderPayload: any): Promise<{ success: boolean; order?: Order; error?: string }> {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });
      return await res.json();
    } catch (e) {
      console.error('API error creating order', e);
      return { success: false, error: 'Network error placing order' };
    }
  },

  async cancelOrder(
    orderId: string,
    cancelledBy: 'customer' | 'seller' | 'admin' = 'customer',
    reason?: string,
    storeId?: string
  ): Promise<{ success: boolean; order?: Order; error?: string; message?: string }> {
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cancelledBy, reason, storeId }),
      });
      return await res.json();
    } catch (e) {
      console.error('API error cancelling order', e);
      return { success: false, error: 'Network error while cancelling order' };
    }
  },

  async updateOrderStatus(orderId: string, status: OrderStatus, cancelReason?: string): Promise<{ success: boolean; order?: Order }> {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, cancelReason }),
      });
      return await res.json();
    } catch (e) {
      console.error('API error updating status', e);
      return { success: false };
    }
  },

  async verifyDeliveryOtp(orderId: string, otp: string): Promise<{ success: boolean; message?: string; error?: string; order?: Order }> {
    try {
      const res = await fetch(`/api/orders/${orderId}/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp }),
      });
      return await res.json();
    } catch (e) {
      console.error('API error verifying OTP', e);
      return { success: false, error: 'Failed to verify OTP' };
    }
  },

  async askAiAssistant(message: string, language: string, budget?: number): Promise<{ reply: string; suggestedProductIds: string[] }> {
    try {
      const res = await fetch('/api/ai/shopping-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, language, budget }),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error('API error calling AI assistant', e);
    }
    return {
      reply: language === 'hi'
        ? 'राधे राधे! मैं आपकी सहायता के लिए तैयार हूँ। कृपया अपना पसंदीदा पैकेटबंद सामान बताएं।'
        : 'Radhe Radhe! I am ready to help you find fresh packaged essentials within 5 km in Mathura.',
      suggestedProductIds: [],
    };
  },

  async getAiBusinessInsights(storeId?: string): Promise<any> {
    try {
      const res = await fetch('/api/ai/business-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storeId }),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.error('API error getting business insights', e);
    }
    return null;
  },
};
