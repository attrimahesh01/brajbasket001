export type Language = 'en' | 'hi';

export type UserRole = 'customer' | 'seller' | 'delivery' | 'admin';

export type ProductCategory = 'Packaged Food' | 'Daily-Use Items';

export type ProductSubcategory =
  // Packaged Food
  | 'Biscuits & Cookies'
  | 'Snacks & Namkeen'
  | 'Chocolates & Sweets'
  | 'Instant Noodles & Ready-to-eat'
  | 'Breakfast Cereals'
  | 'Packaged Bakery & Rusks'
  | 'Packaged Spices & Seasonings'
  | 'Packaged Pulses & Staples'
  | 'Packaged Cooking Oils & Ghee'
  | 'Packaged Beverages & Juices'
  | 'Tea, Coffee & Drink Mixes'
  | 'Packaged Dairy & Cold Chain'
  // Daily-Use Items
  | 'Soaps & Body Wash'
  | 'Shampoo & Hair Care'
  | 'Toothpaste & Oral Care'
  | 'Detergents & Fabric Care'
  | 'Dishwash & Kitchen Care'
  | 'Household Cleaning Essentials'
  | 'Packaged Paper & Tissues'
  | 'Personal Hygiene & Grooming';

export interface MathuraLocation {
  id: string;
  name: string;
  nameHi: string;
  landmark: string;
  lat: number;
  lng: number;
  pincode: string;
  zone: string;
}

export interface Store {
  id: string;
  name: string;
  nameHi: string;
  ownerName: string;
  phone: string;
  address: string;
  locality: string;
  lat: number;
  lng: number;
  rating: number;
  reviewsCount: number;
  openingTime: string;
  closingTime: string;
  isOpen: boolean;
  isVerified: boolean;
  serviceRadiusKm: number;
  bannerImage: string;
  categories: ProductCategory[];
  commissionRate: number;
  minOrderValue: number;
}

export interface ProductVariant {
  id: string;
  packSize: string;
  price: number;
  mrp: number;
  stock: number;
  sku: string;
}

export interface Product {
  id: string;
  storeId: string;
  storeName: string;
  name: string;
  hindiName: string;
  brand: string;
  category: ProductCategory;
  subcategory: ProductSubcategory;
  mrp: number;
  price: number;
  sellingUnit: string;
  stock: number;
  minStockAlert: number;
  image: string;
  barcode: string;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  storageInfo: string;
  packagingType: string; // e.g. "Vacuum Sealed Tetra Pak", "Nitrogen Flushed Foil Pouch"
  description: string;
  rating: number;
  reviewsCount: number;
  isPackagedVerified: true;
  isDeactivated?: boolean;
  variants?: ProductVariant[];
  ingredients?: string;
  shelfLifeDays?: number;
}

export interface DeliveryEligibilityResult {
  isEligible: boolean;
  distanceKm: number;
  storeId: string;
  storeName: string;
  serviceRadiusKm: number;
  estimatedTimeMin: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  reason?: string;
}

export interface DeliveryAddress {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  recipientName: string;
  phone: string;
  flatNumber: string;
  streetName: string;
  locality: string;
  landmark?: string;
  city: string; // "Mathura"
  pincode: string;
  lat: number;
  lng: number;
  isDefault: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant?: ProductVariant;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'flat';
  value: number;
  minOrder: number;
  maxDiscount?: number;
  description: string;
  descriptionHi: string;
  expiryDate: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Ready for Dispatch'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Payment Failed'
  | 'Refund Pending'
  | 'Refunded';

export type PaymentMethod = 'UPI' | 'CARD' | 'NETBANKING' | 'COD';

export type PaymentStatus = 'PAID' | 'PENDING' | 'FAILED' | 'REFUNDED';

export interface OrderItem {
  productId: string;
  name: string;
  hindiName: string;
  brand: string;
  sellingUnit: string;
  price: number;
  mrp: number;
  quantity: number;
  total: number;
  image: string;
}

export interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  vehicleType: string;
  vehicleNumber: string;
  rating: number;
  isOnline: boolean;
  activeOrderId?: string;
}

export interface Order {
  id: string;
  storeId: string;
  storeName: string;
  storePhone: string;
  storeAddress: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: DeliveryAddress;
  distanceKm: number;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  packagingFee: number;
  discountAmount: number;
  couponCode?: string;
  finalTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentTxnId: string;
  orderStatus: OrderStatus;
  deliveryOtp: string; // 4-digit code
  estimatedDeliveryMin: number;
  deliveryPartner?: DeliveryPartner;
  deliveryInstructions?: string;
  cancelReason?: string;
  cancelledBy?: 'customer' | 'seller' | 'admin';
  refundStatus?: 'NONE' | 'REFUND_PENDING' | 'REFUNDED';
  statusTimestamps: {
    created: string;
    confirmed?: string;
    processing?: string;
    readyForDispatch?: string;
    outForDelivery?: string;
    delivered?: string;
    cancelled?: string;
  };
}

export interface PlatformSettings {
  serviceRadiusKm: number; // default 5.0
  minOrderValue: number; // default 99
  baseDeliveryFee: number; // default 20
  freeDeliveryThreshold: number; // default 399
  packagingFee: number; // default 5
  platformCommissionRate: number; // default 8%
  allowCOD: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  suggestedProductIds?: string[];
  timestamp: string;
}
