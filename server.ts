import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_STORES,
  MATHURA_LOCATIONS,
} from './src/data/mockData';
import { Coupon, Order, OrderStatus, PlatformSettings, Product, Store } from './src/types';
import { calculateHaversineDistanceKm, evaluateStoreDeliveryEligibility } from './src/utils/distance';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- PERSISTENT FILE DATABASE SETUP ---
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'brij_basket_db.json');

interface DatabaseSchema {
  stores: Store[];
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  settings: PlatformSettings;
}

function initDatabase(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (data.stores && data.products && data.orders) {
        // Ensure store IDs match updated G.L. Bajaj stores if older db exists
        return {
          stores: data.stores.length ? data.stores : JSON.parse(JSON.stringify(INITIAL_STORES)),
          products: data.products.length ? data.products : JSON.parse(JSON.stringify(INITIAL_PRODUCTS)),
          orders: data.orders || [],
          coupons: data.coupons || JSON.parse(JSON.stringify(INITIAL_COUPONS)),
          settings: data.settings || JSON.parse(JSON.stringify(INITIAL_SETTINGS)),
        };
      }
    }
  } catch (err) {
    console.warn('Error reading db file, falling back to initial seed data:', err);
  }

  const initialDb: DatabaseSchema = {
    stores: JSON.parse(JSON.stringify(INITIAL_STORES)),
    products: JSON.parse(JSON.stringify(INITIAL_PRODUCTS)),
    orders: JSON.parse(JSON.stringify(INITIAL_ORDERS)),
    coupons: JSON.parse(JSON.stringify(INITIAL_COUPONS)),
    settings: JSON.parse(JSON.stringify(INITIAL_SETTINGS)),
  };

  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write initial db file:', err);
  }

  return initialDb;
}

const db = initDatabase();
let stores: Store[] = db.stores;
let products: Product[] = db.products;
let orders: Order[] = db.orders;
let coupons: Coupon[] = db.coupons;
let settings: PlatformSettings = db.settings;

function saveDb() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const payload: DatabaseSchema = {
      stores,
      products,
      orders,
      coupons,
      settings,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(payload, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save to database file:', err);
  }
}

// Initialize Gemini Client
const geminiApiKey = process.env.GEMINI_API_KEY || '';
let geminiClient: GoogleGenAI | null = null;
if (geminiApiKey) {
  try {
    geminiClient = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.error('Failed to initialize GoogleGenAI client:', err);
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'Brij Basket Hyperlocal Engine',
      referenceLocation: 'G.L. Bajaj Group of Institutions, Mathura (27.6472, 77.5517)',
      totalStores: stores.length,
      totalActiveProducts: products.filter((p) => !p.isDeactivated).length,
      totalOrders: orders.length,
      time: new Date().toISOString(),
    });
  });

  // Settings
  app.get('/api/settings', (_req: Request, res: Response) => {
    res.json(settings);
  });

  app.put('/api/settings', (req: Request, res: Response) => {
    const updated = req.body;
    if (typeof updated.serviceRadiusKm === 'number') {
      settings.serviceRadiusKm = Math.max(1, Math.min(15, updated.serviceRadiusKm));
    }
    if (typeof updated.minOrderValue === 'number') settings.minOrderValue = updated.minOrderValue;
    if (typeof updated.baseDeliveryFee === 'number') settings.baseDeliveryFee = updated.baseDeliveryFee;
    if (typeof updated.freeDeliveryThreshold === 'number') settings.freeDeliveryThreshold = updated.freeDeliveryThreshold;
    saveDb();
    res.json({ success: true, settings });
  });

  // Locations around G.L. Bajaj Group of Institutions, Mathura
  app.get('/api/locations', (_req: Request, res: Response) => {
    res.json(MATHURA_LOCATIONS);
  });

  // Stores
  app.get('/api/stores', (req: Request, res: Response) => {
    const lat = req.query.lat ? Number(req.query.lat) : undefined;
    const lng = req.query.lng ? Number(req.query.lng) : undefined;

    if (lat !== undefined && lng !== undefined && !isNaN(lat) && !isNaN(lng)) {
      const storesWithDistance = stores.map((store) => {
        const eligibility = evaluateStoreDeliveryEligibility(
          store,
          lat,
          lng,
          settings.serviceRadiusKm,
          0,
          settings.freeDeliveryThreshold
        );
        return {
          ...store,
          distanceKm: eligibility.distanceKm,
          isEligible: eligibility.isEligible,
          estimatedTimeMin: eligibility.estimatedTimeMin,
          deliveryFee: eligibility.deliveryFee,
        };
      });
      res.json(storesWithDistance);
    } else {
      res.json(stores);
    }
  });

  app.get('/api/stores/:id', (req: Request, res: Response) => {
    const store = stores.find((s) => s.id === req.params.id);
    if (!store) return res.status(404).json({ error: 'Store not found' });
    res.json(store);
  });

  // Seller store address & pin location update
  app.put('/api/seller/store/:id', (req: Request, res: Response) => {
    const storeIndex = stores.findIndex((s) => s.id === req.params.id);
    if (storeIndex === -1) return res.status(404).json({ error: 'Store not found' });

    const { name, address, locality, lat, lng, phone, openingTime, closingTime } = req.body;
    if (typeof lat === 'number' && typeof lng === 'number') {
      stores[storeIndex].lat = lat;
      stores[storeIndex].lng = lng;
    }
    if (address) stores[storeIndex].address = address;
    if (locality) stores[storeIndex].locality = locality;
    if (name) stores[storeIndex].name = name;
    if (phone) stores[storeIndex].phone = phone;
    if (openingTime) stores[storeIndex].openingTime = openingTime;
    if (closingTime) stores[storeIndex].closingTime = closingTime;

    saveDb();
    res.json({ success: true, store: stores[storeIndex] });
  });

  // Delivery check endpoint
  app.post('/api/delivery-check', (req: Request, res: Response) => {
    const { storeId, lat, lng, subtotal = 0 } = req.body;
    if (!lat || !lng) {
      return res.status(400).json({ error: 'Customer latitude and longitude required' });
    }

    const store = stores.find((s) => s.id === storeId) || stores[0];
    const eligibility = evaluateStoreDeliveryEligibility(
      store,
      Number(lat),
      Number(lng),
      settings.serviceRadiusKm,
      Number(subtotal),
      settings.freeDeliveryThreshold
    );

    res.json(eligibility);
  });

  // Products catalog (Excludes deactivated items from public listings)
  app.get('/api/products', (req: Request, res: Response) => {
    const { category, subcategory, storeId, search, brand, includeDeactivated } = req.query;
    let filtered = products;

    if (!includeDeactivated) {
      filtered = filtered.filter((p) => !p.isDeactivated);
    }

    if (storeId) {
      filtered = filtered.filter((p) => p.storeId === storeId);
    }
    if (category) {
      filtered = filtered.filter((p) => p.category === category);
    }
    if (subcategory) {
      filtered = filtered.filter((p) => p.subcategory === subcategory);
    }
    if (brand) {
      filtered = filtered.filter((p) => p.brand.toLowerCase() === String(brand).toLowerCase());
    }
    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.hindiName.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    res.json(filtered);
  });

  app.get('/api/products/:id', (req: Request, res: Response) => {
    const prod = products.find((p) => p.id === req.params.id);
    if (!prod) return res.status(404).json({ error: 'Product not found' });
    res.json(prod);
  });

  // Coupons
  app.get('/api/coupons', (_req: Request, res: Response) => {
    res.json(coupons);
  });

  app.post('/api/coupons/apply', (req: Request, res: Response) => {
    const { code, subtotal } = req.body;
    if (!code || typeof subtotal !== 'number') {
      return res.status(400).json({ valid: false, error: 'Code and subtotal required' });
    }

    const coupon = coupons.find((c) => c.code.toUpperCase() === String(code).trim().toUpperCase());
    if (!coupon) {
      return res.status(404).json({ valid: false, error: 'Invalid coupon code' });
    }

    if (subtotal < coupon.minOrder) {
      return res.status(400).json({
        valid: false,
        error: `Minimum order value for ${coupon.code} is ₹${coupon.minOrder}`,
      });
    }

    let discount = 0;
    if (coupon.discountType === 'flat') {
      discount = coupon.value;
    } else if (coupon.discountType === 'percentage') {
      discount = Math.round((subtotal * coupon.value) / 100);
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    }

    res.json({
      valid: true,
      code: coupon.code,
      discount,
      description: coupon.description,
    });
  });

  // Orders
  app.get('/api/orders', (req: Request, res: Response) => {
    const { storeId, phone } = req.query;
    let list = orders;
    if (storeId) list = list.filter((o) => o.storeId === storeId);
    if (phone) list = list.filter((o) => o.customerPhone === phone);
    res.json(list);
  });

  app.get('/api/orders/:id', (req: Request, res: Response) => {
    const order = orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  });

  // Create order with strict 5km validation and stock reduction
  app.post('/api/orders', (req: Request, res: Response) => {
    const {
      storeId,
      customerName,
      customerPhone,
      deliveryAddress,
      items,
      couponCode,
      paymentMethod,
      deliveryInstructions,
    } = req.body;

    if (!storeId || !deliveryAddress || !items || !items.length) {
      return res.status(400).json({ error: 'Missing mandatory order fields' });
    }

    const store = stores.find((s) => s.id === storeId);
    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // STRICT 5 KM RADIUS VALIDATION
    const distanceKm = calculateHaversineDistanceKm(
      store.lat,
      store.lng,
      deliveryAddress.lat,
      deliveryAddress.lng
    );

    const radiusLimit = settings.serviceRadiusKm || 5.0;
    if (distanceKm > radiusLimit) {
      return res.status(400).json({
        error: `Delivery address is ${distanceKm} km away from store. Our strict hyperlocal radius limit is ${radiusLimit} km.`,
        distanceKm,
        limit: radiusLimit,
      });
    }

    // Stock validation
    for (const item of items) {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) {
        return res.status(400).json({ error: `Product ${item.name} is no longer available` });
      }
      if (prod.stock < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for ${prod.name}. Available: ${prod.stock}, requested: ${item.quantity}`,
        });
      }
    }

    // Deduct stock safely
    for (const item of items) {
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
      }
    }

    // Calculate financials
    const subtotal = items.reduce(
      (sum: number, it: { price: number; quantity: number }) => sum + it.price * it.quantity,
      0
    );

    let deliveryFee = subtotal >= settings.freeDeliveryThreshold ? 0 : distanceKm <= 2.0 ? 15 : 25;
    let packagingFee = settings.packagingFee || 5;

    let discountAmount = 0;
    if (couponCode) {
      const c = coupons.find((cp) => cp.code.toUpperCase() === String(couponCode).toUpperCase());
      if (c && subtotal >= c.minOrder) {
        if (c.discountType === 'flat') discountAmount = c.value;
        else if (c.discountType === 'percentage') {
          discountAmount = Math.round((subtotal * c.value) / 100);
          if (c.maxDiscount) discountAmount = Math.min(discountAmount, c.maxDiscount);
        }
      }
    }

    const finalTotal = Math.max(0, subtotal + deliveryFee + packagingFee - discountAmount);

    // Generate random 4-digit Delivery OTP
    const deliveryOtp = String(Math.floor(1000 + Math.random() * 9000));
    const orderId = `BB-MTH-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: orderId,
      storeId: store.id,
      storeName: store.name,
      storePhone: store.phone,
      storeAddress: store.address,
      customerName: customerName || 'Valued Customer',
      customerPhone: customerPhone || '+91 98370 00000',
      deliveryAddress,
      distanceKm,
      items,
      subtotal,
      deliveryFee,
      packagingFee,
      discountAmount,
      couponCode,
      finalTotal,
      paymentMethod: paymentMethod || 'UPI',
      paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PAID',
      paymentTxnId: `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      orderStatus: 'Confirmed',
      deliveryOtp,
      estimatedDeliveryMin: distanceKm <= 2 ? 20 : 30,
      deliveryPartner: {
        id: 'dp-mth-default',
        name: 'Ramesh Sharma',
        phone: '+91 97190 55432',
        vehicleType: 'Hero Splendor Plus',
        vehicleNumber: 'UP 85 AZ 4912',
        rating: 4.9,
        isOnline: true,
        activeOrderId: orderId,
      },
      deliveryInstructions,
      statusTimestamps: {
        created: new Date().toISOString(),
        confirmed: new Date().toISOString(),
      },
    };

    orders.unshift(newOrder);
    saveDb();

    res.status(201).json({
      success: true,
      order: newOrder,
    });
  });

  // Dedicated Cancel Order Endpoint for both Customers and Sellers
  app.post('/api/orders/:id/cancel', (req: Request, res: Response) => {
    const { cancelledBy = 'customer', reason = 'Order cancelled', storeId } = req.body;
    const order = orders.find((o) => o.id === req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    if (order.orderStatus === 'Cancelled') {
      return res.status(400).json({ success: false, error: 'Order is already cancelled' });
    }

    if (order.orderStatus === 'Delivered') {
      return res.status(400).json({ success: false, error: 'Delivered orders cannot be cancelled' });
    }

    // If seller cancelled, ensure order belongs to seller's store
    if (cancelledBy === 'seller' && storeId && storeId !== order.storeId) {
      return res.status(403).json({ success: false, error: 'Unauthorized: Order belongs to a different store' });
    }

    // Customer cancellation rule: allowed if before delivery completion
    order.orderStatus = 'Cancelled';
    order.cancelledBy = cancelledBy;
    order.cancelReason = reason;
    order.statusTimestamps.cancelled = new Date().toISOString();

    // Restore stock exactly once
    for (const item of order.items) {
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        prod.stock += item.quantity;
      }
    }

    // Trigger refund if payment was collected
    if (order.paymentStatus === 'PAID') {
      order.paymentStatus = 'REFUNDED';
      order.refundStatus = 'REFUNDED';
    } else {
      order.refundStatus = 'NONE';
    }

    saveDb();

    res.json({
      success: true,
      message: `Order #${order.id} cancelled successfully by ${cancelledBy}. Stock restored to catalog.`,
      order,
    });
  });

  // Update order status (for seller/delivery partner/admin)
  app.patch('/api/orders/:id/status', (req: Request, res: Response) => {
    const { status, cancelReason, cancelledBy = 'seller' } = req.body;
    const order = orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const validStatuses: OrderStatus[] = [
      'Pending',
      'Confirmed',
      'Processing',
      'Ready for Dispatch',
      'Out for Delivery',
      'Delivered',
      'Cancelled',
      'Payment Failed',
      'Refund Pending',
      'Refunded',
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    order.orderStatus = status;
    const now = new Date().toISOString();

    if (status === 'Processing') order.statusTimestamps.processing = now;
    if (status === 'Ready for Dispatch') order.statusTimestamps.readyForDispatch = now;
    if (status === 'Out for Delivery') order.statusTimestamps.outForDelivery = now;
    if (status === 'Delivered') {
      order.statusTimestamps.delivered = now;
      if (order.paymentMethod === 'COD') order.paymentStatus = 'PAID';
    }
    if (status === 'Cancelled') {
      order.statusTimestamps.cancelled = now;
      order.cancelledBy = cancelledBy;
      order.cancelReason = cancelReason || 'Cancelled';
      // Restock items
      for (const it of order.items) {
        const prod = products.find((p) => p.id === it.productId);
        if (prod) prod.stock += it.quantity;
      }
      if (order.paymentStatus === 'PAID') {
        order.paymentStatus = 'REFUNDED';
        order.refundStatus = 'REFUNDED';
      }
    }

    saveDb();
    res.json({ success: true, order });
  });

  // Verify delivery OTP
  app.post('/api/orders/:id/verify-otp', (req: Request, res: Response) => {
    const { otp } = req.body;
    const order = orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    if (order.deliveryOtp !== String(otp).trim()) {
      return res.status(400).json({ success: false, error: 'Incorrect 4-digit OTP provided' });
    }

    order.orderStatus = 'Delivered';
    order.statusTimestamps.delivered = new Date().toISOString();
    if (order.paymentMethod === 'COD') {
      order.paymentStatus = 'PAID';
    }

    saveDb();
    res.json({ success: true, message: 'OTP verified successfully. Order marked Delivered!', order });
  });

  // Seller Product Management: ADD PRODUCT
  app.post('/api/seller/products', (req: Request, res: Response) => {
    const {
      storeId,
      name,
      hindiName,
      brand,
      category,
      subcategory,
      mrp,
      price,
      sellingUnit,
      stock,
      expiryDate,
      storageInfo,
      packagingType,
      description,
      image,
      barcode,
    } = req.body;

    // Strict validation
    if (!name || !brand || !category || !subcategory || !price || !sellingUnit || stock === undefined || !expiryDate) {
      return res.status(400).json({
        success: false,
        error: 'Missing mandatory product fields. Name, brand, category, subcategory, price, stock, and expiry date are required.',
      });
    }

    const targetStoreId = storeId || stores[0].id;
    const store = stores.find((s) => s.id === targetStoreId) || stores[0];

    const newProd: Product = {
      id: `prod-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      storeId: store.id,
      storeName: store.name,
      name: String(name).trim(),
      hindiName: hindiName ? String(hindiName).trim() : String(name).trim(),
      brand: String(brand).trim(),
      category: category as any,
      subcategory: subcategory as any,
      mrp: Number(mrp) || Number(price),
      price: Number(price),
      sellingUnit: String(sellingUnit).trim(),
      stock: Math.max(0, Number(stock)),
      minStockAlert: 8,
      image: image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80',
      barcode: barcode || `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      batchNumber: `BB-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      expiryDate: String(expiryDate).trim(),
      storageInfo: storageInfo || 'Store in cool and dry place',
      packagingType: packagingType || 'Factory Sealed Pack',
      description: description || `${name} by ${brand}. Factory sealed packaging.`,
      rating: 5.0,
      reviewsCount: 1,
      isPackagedVerified: true,
      isDeactivated: false,
    };

    products.unshift(newProd);
    saveDb();

    res.status(201).json({ success: true, product: newProd });
  });

  // Seller Product Management: EDIT PRODUCT
  app.put('/api/seller/products/:id', (req: Request, res: Response) => {
    const index = products.findIndex((p) => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, error: 'Product not found' });

    const updates = req.body;
    // Allow updating all mutable fields
    products[index] = {
      ...products[index],
      ...updates,
      price: updates.price !== undefined ? Number(updates.price) : products[index].price,
      mrp: updates.mrp !== undefined ? Number(updates.mrp) : products[index].mrp,
      stock: updates.stock !== undefined ? Math.max(0, Number(updates.stock)) : products[index].stock,
    };

    saveDb();
    res.json({ success: true, product: products[index] });
  });

  // Seller Product Management: DELETE PRODUCT (Safe deletion/deactivation)
  app.delete('/api/seller/products/:id', (req: Request, res: Response) => {
    const { storeId } = req.query;
    const index = products.findIndex((p) => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const prod = products[index];

    // Authorization check
    if (storeId && prod.storeId !== storeId) {
      return res.status(403).json({ success: false, error: 'Unauthorized: Product belongs to another store' });
    }

    // Safe deletion: mark isDeactivated to preserve historical order lookups
    prod.isDeactivated = true;
    saveDb();

    res.json({
      success: true,
      message: `Product "${prod.name}" deleted successfully from catalog.`,
      deletedProductId: prod.id,
    });
  });

  // AI Shopping Assistant Endpoint
  app.post('/api/ai/shopping-assistant', async (req: Request, res: Response) => {
    const { message, language = 'en', budget } = req.body;
    if (!message) return res.status(400).json({ error: 'Message required' });

    const activeProds = products.filter((p) => !p.isDeactivated);
    const catalogSummary = activeProds
      .map(
        (p) =>
          `[ID: ${p.id}] ${p.name} (${p.hindiName}) | Brand: ${p.brand} | Cat: ${p.category} > ${p.subcategory} | Price: ₹${p.price} | Stock: ${p.stock} | Unit: ${p.sellingUnit} | Expiry: ${p.expiryDate}`
      )
      .join('\n');

    const systemInstruction = `You are "Brij AI", the friendly, hyper-local shopping assistant for "Brij Basket" based near G.L. Bajaj Group of Institutions, Mathura, Uttar Pradesh, India.
IMPORTANT PLATFORM RULES:
1. Brij Basket exclusively sells PACKAGED branded foods (biscuits, namkeen, packaged dairy, spices, staples, noodles) and PACKAGED daily-use essentials (soap, toothpaste, shampoo, detergents). We DO NOT sell loose/fresh vegetables, fresh fruits, or unpackaged produce.
2. Delivery is strictly within a 5 km radius around shops near G.L. Bajaj Group of Institutions, Mathura (Akbarpur, Chaumuha, etc.).
3. Suggest specific matching product IDs from our real catalog below. Format suggestions cleanly with their exact name, price, and why they fit.
4. Support the customer in their chosen language (${language === 'hi' ? 'Hindi / हिंदी' : 'English / Hinglish'}).
5. If the user mentions a budget (e.g. ₹200 or ₹500), construct an optimal basket within that limit and calculate the total.

REAL CATALOG INVENTORY:
${catalogSummary}
`;

    if (geminiClient) {
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Gemini API timeout')), 4500)
        );

        const geminiPromise = geminiClient.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: `Customer query: "${message}"${budget ? ` with a budget of ₹${budget}` : ''}`,
          config: {
            systemInstruction,
          },
        });

        const response: any = await Promise.race([geminiPromise, timeoutPromise]);
        const replyText = response.text || 'Radhe Radhe! How can I assist you with your packaged grocery basket today?';

        const suggestedIds = activeProds
          .filter(
            (p) =>
              replyText.includes(p.id) ||
              replyText.toLowerCase().includes(p.name.toLowerCase()) ||
              replyText.toLowerCase().includes(p.brand.toLowerCase())
          )
          .slice(0, 4)
          .map((p) => p.id);

        return res.json({
          reply: replyText,
          suggestedProductIds: suggestedIds,
        });
      } catch (geminiError) {
        console.error('Gemini API call failed, falling back to rule-based assistant:', geminiError);
      }
    }

    // Intelligent Fallback Assistant
    const qLower = String(message).toLowerCase();
    const matchedProducts = activeProds
      .filter((p) => {
        return (
          qLower.includes(p.brand.toLowerCase()) ||
          qLower.includes(p.category.toLowerCase()) ||
          qLower.includes(p.subcategory.toLowerCase()) ||
          p.name.toLowerCase().split(' ').some((word) => word.length > 3 && qLower.includes(word)) ||
          p.hindiName.includes(message)
        );
      })
      .slice(0, 3);

    const isHindi = language === 'hi' || /[\u0900-\u097F]/.test(message);

    let reply = '';
    if (isHindi) {
      reply = `राधे राधे! बृज बास्केट (G.L. Bajaj, मथुरा) में आपका स्वागत है। हमारे पास केवल 100% सीलबंद और ब्रांडेड पैकेटबंद खाद्य व दैनिक उपयोग का सामान 5 किमी के दायरे में 25 मिनट में डिलीवर होता है।\n`;
      if (matchedProducts.length > 0) {
        reply += `आपकी खोज के लिए अनुशंसित सामान:\n` +
          matchedProducts.map((p) => `• ${p.hindiName} - मात्र ₹${p.price} (${p.sellingUnit})`).join('\n');
      } else {
        reply += `आप बिस्कुट, नमकीन, टाटा नमक, मैगी, अमूल बटर, सर्फ एक्सेल, या डेटॉल साबुन में से क्या देखना चाहेंगे?`;
      }
    } else {
      reply = `Radhe Radhe! Welcome to Brij Basket (G.L. Bajaj, Mathura). We strictly deliver 100% factory-sealed packaged goods & daily hygiene essentials within 5 km in under 30 minutes.\n`;
      if (matchedProducts.length > 0) {
        reply += `Here are the top matches from our live inventory:\n` +
          matchedProducts.map((p) => `• ${p.name} - ₹${p.price} (${p.sellingUnit}) [Expiry: ${p.expiryDate}]`).join('\n');
      } else {
        reply += `I can help you build a basket for evening tea snacks, morning breakfast, or monthly cleaning supplies under any budget. What are you looking for?`;
      }
    }

    res.json({
      reply,
      suggestedProductIds: matchedProducts.map((p) => p.id),
    });
  });

  // AI Business Insights for Seller/Admin
  app.post('/api/ai/business-insights', async (req: Request, res: Response) => {
    const { storeId } = req.body;
    const storeProducts = (storeId ? products.filter((p) => p.storeId === storeId) : products).filter((p) => !p.isDeactivated);

    const lowStockItems = storeProducts.filter((p) => p.stock <= p.minStockAlert);
    const nearExpiryItems = storeProducts.filter((p) => {
      const exp = new Date(p.expiryDate).getTime();
      const threeMonths = Date.now() + 90 * 24 * 3600 * 1000;
      return exp < threeMonths;
    });

    res.json({
      totalSKUs: storeProducts.length,
      lowStockCount: lowStockItems.length,
      lowStockItems: lowStockItems.map((p) => ({ id: p.id, name: p.name, stock: p.stock, alert: p.minStockAlert })),
      nearExpiryCount: nearExpiryItems.length,
      demandForecast: [
        { category: 'Snacks & Namkeen', forecast: '+28% growth due to student & highway demand', suggestion: 'Increase Haldiram & Britannia stock around GL Bajaj' },
        { category: 'Packaged Dairy', forecast: 'High daily velocity for Amul Tetra Pak Milk', suggestion: 'Maintain daily 40-unit buffer' },
        { category: 'Detergents & Fabric Care', forecast: 'Steady weekend hostel spike', suggestion: 'Offer bundle with dishwash gel' },
      ],
    });
  });

  // --- VITE MIDDLEWARE OR STATIC SERVING ---
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Brij Basket] Fullstack server running on http://0.0.0.0:${PORT}`);
    console.log(`[Brij Basket] Reference Location: G.L. Bajaj Group of Institutions, Mathura (27.6472, 77.5517)`);
  });
}

startServer();
