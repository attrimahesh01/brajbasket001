import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  Store,
  Package,
  Layers,
  Calendar,
  AlertCircle,
  TrendingUp,
  CheckCircle2,
  Clock,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Sparkles,
  DollarSign,
  Truck,
  RotateCcw,
  MapPin,
  ShieldAlert,
  Image as ImageIcon,
  Tag,
  AlertTriangle,
  Navigation,
} from 'lucide-react';
import { Order, OrderStatus, Product, ProductCategory, ProductSubcategory } from '../types';

export const SellerDashboard: React.FC = () => {
  const {
    stores,
    selectedStore,
    setSelectedStore,
    products,
    addProduct,
    editProduct,
    deleteProduct,
    updateStoreLocation,
    orders,
    cancelOrder,
    refreshOrders,
    showToast,
  } = useApp();

  const currentStore = selectedStore || stores[0];
  const storeProducts = products.filter((p) => p.storeId === currentStore?.id && !p.isDeactivated);
  const storeOrders = orders.filter((o) => o.storeId === currentStore?.id);

  const [activeTab, setActiveTab] = useState<'orders' | 'inventory' | 'insights'>('orders');

  // Add Product Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addName, setAddName] = useState('');
  const [addHindiName, setAddHindiName] = useState('');
  const [addBrand, setAddBrand] = useState('');
  const [addCategory, setAddCategory] = useState<ProductCategory>('Packaged Food');
  const [addSubcategory, setAddSubcategory] = useState<ProductSubcategory>('Snacks & Namkeen');
  const [addPrice, setAddPrice] = useState<number>(99);
  const [addMrp, setAddMrp] = useState<number>(115);
  const [addStock, setAddStock] = useState<number>(40);
  const [addSellingUnit, setAddSellingUnit] = useState('200g Sealed Pouch');
  const [addExpiryDate, setAddExpiryDate] = useState('2027-04-15');
  const [addPackagingType, setAddPackagingType] = useState('Nitrogen Flushed Foil Pouch');
  const [addStorageInfo, setAddStorageInfo] = useState('Store in cool, dry place');
  const [addDescription, setAddDescription] = useState('');
  const [addImage, setAddImage] = useState('https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600&auto=format&fit=crop&q=80');
  const [addError, setAddError] = useState<string | null>(null);

  // Edit Product Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editMrp, setEditMrp] = useState<number>(0);
  const [editStock, setEditStock] = useState<number>(0);
  const [editExpiry, setEditExpiry] = useState<string>('');
  const [editSellingUnit, setEditSellingUnit] = useState<string>('');
  const [editPackagingType, setEditPackagingType] = useState<string>('');

  // Seller Cancel Order State
  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState('Item out of stock in warehouse');

  // Shop Address & Pin Location State
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [shopName, setShopName] = useState(currentStore?.name || '');
  const [shopAddress, setShopAddress] = useState(currentStore?.address || '');
  const [shopLocality, setShopLocality] = useState(currentStore?.locality || '');
  const [shopPhone, setShopPhone] = useState(currentStore?.phone || '');
  const [shopLat, setShopLat] = useState(currentStore?.lat || 27.6478);
  const [shopLng, setShopLng] = useState(currentStore?.lng || 77.5522);

  // AI Insights State
  const [insights, setInsights] = useState<any>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    if (currentStore) {
      setShopName(currentStore.name);
      setShopAddress(currentStore.address);
      setShopLocality(currentStore.locality);
      setShopPhone(currentStore.phone);
      setShopLat(currentStore.lat);
      setShopLng(currentStore.lng);
    }
  }, [currentStore?.id]);

  useEffect(() => {
    if (activeTab === 'insights') {
      setLoadingInsights(true);
      api.getAiBusinessInsights(currentStore?.id).then((data) => {
        setInsights(data);
        setLoadingInsights(false);
      });
    }
  }, [activeTab, currentStore?.id]);

  const handleOpenAddModal = () => {
    setAddName('');
    setAddHindiName('');
    setAddBrand('');
    setAddPrice(99);
    setAddMrp(115);
    setAddStock(35);
    setAddSellingUnit('200g Sealed Pouch');
    setAddExpiryDate('2027-04-15');
    setAddPackagingType('Nitrogen Flushed Foil Pouch');
    setAddStorageInfo('Store in cool, dry place');
    setAddDescription('');
    setAddError(null);
    setIsAddModalOpen(true);
  };

  const handleSaveNewProduct = async () => {
    if (!addName.trim() || !addBrand.trim() || !addPrice || addStock === undefined) {
      setAddError('Please fill in product name, brand, valid price and stock quantity.');
      return;
    }

    const payload: Partial<Product> = {
      storeId: currentStore.id,
      storeName: currentStore.name,
      name: addName.trim(),
      hindiName: addHindiName.trim() || addName.trim(),
      brand: addBrand.trim(),
      category: addCategory,
      subcategory: addSubcategory,
      price: Number(addPrice),
      mrp: Number(addMrp) || Number(addPrice),
      stock: Number(addStock),
      sellingUnit: addSellingUnit.trim(),
      expiryDate: addExpiryDate,
      packagingType: addPackagingType.trim(),
      storageInfo: addStorageInfo.trim(),
      description: addDescription.trim() || `${addName} from ${addBrand}. 100% factory sealed.`,
      image: addImage,
    };

    const res = await addProduct(payload);
    if (res.success) {
      setIsAddModalOpen(false);
    } else {
      setAddError(res.error || 'Failed to add product');
    }
  };

  const handleStartEdit = (prod: Product) => {
    setEditingProduct(prod);
    setEditPrice(prod.price);
    setEditMrp(prod.mrp);
    setEditStock(prod.stock);
    setEditExpiry(prod.expiryDate);
    setEditSellingUnit(prod.sellingUnit);
    setEditPackagingType(prod.packagingType);
  };

  const handleSaveEdit = async () => {
    if (!editingProduct) return;
    const res = await editProduct(editingProduct.id, {
      price: Number(editPrice),
      mrp: Number(editMrp),
      stock: Number(editStock),
      expiryDate: editExpiry,
      sellingUnit: editSellingUnit,
      packagingType: editPackagingType,
    });
    if (res.success) {
      setEditingProduct(null);
    }
  };

  const handleDeleteProduct = async (prod: Product) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${prod.name}" from your store? It will be safely removed from customer storefront.`
    );
    if (confirmDelete) {
      await deleteProduct(prod.id, currentStore.id);
    }
  };

  const handleSellerCancelOrder = async () => {
    if (!cancellingOrder) return;
    const res = await cancelOrder(cancellingOrder.id, 'seller', cancelReason, currentStore.id);
    if (res.success) {
      setCancellingOrder(null);
    }
  };

  const handleSaveStoreLocation = async () => {
    const res = await updateStoreLocation(currentStore.id, {
      name: shopName,
      address: shopAddress,
      locality: shopLocality,
      phone: shopPhone,
      lat: Number(shopLat),
      lng: Number(shopLng),
    });
    if (res.success) {
      setIsLocationModalOpen(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    const res = await api.updateOrderStatus(orderId, newStatus);
    if (res.success) {
      await refreshOrders();
      showToast(`Order #${orderId} moved to "${newStatus}"`);
    }
  };

  const totalSales = storeOrders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + o.finalTotal, 0);

  const pendingOrders = storeOrders.filter(
    (o) => o.orderStatus === 'Confirmed' || o.orderStatus === 'Processing'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner / Store Profile */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xl shrink-0">
            <Store className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-stone-900">{currentStore?.name}</h1>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full uppercase">
                Verified Seller
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              {currentStore?.address} • Operating: {currentStore?.openingTime} - {currentStore?.closingTime}
            </p>
            <div className="flex items-center gap-3 mt-1.5 text-[11px]">
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                Lat: {currentStore?.lat.toFixed(4)}, Lng: {currentStore?.lng.toFixed(4)} (Near G.L. Bajaj Mathura)
              </span>
              <button
                onClick={() => setIsLocationModalOpen(true)}
                className="text-blue-700 font-bold hover:underline cursor-pointer"
              >
                Edit Shop Location & Pin
              </button>
            </div>
          </div>
        </div>

        {/* Switch Store if multi-vendor */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-stone-500">Switch Merchant:</span>
          <select
            value={currentStore?.id}
            onChange={(e) => {
              const f = stores.find((s) => s.id === e.target.value);
              if (f) setSelectedStore(f);
            }}
            className="text-xs font-bold bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 outline-none"
          >
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.locality})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-xs text-stone-500 font-medium">Gross Revenue</span>
          <p className="text-2xl font-black text-stone-900 mt-1">₹{totalSales}</p>
          <span className="text-[10px] text-emerald-600 font-bold">100% Settled via UPI/Bank</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-xs text-stone-500 font-medium">Pending Orders</span>
          <p className="text-2xl font-black text-amber-600 mt-1">{pendingOrders.length}</p>
          <span className="text-[10px] text-amber-700 font-semibold">Requires immediate packing</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-xs text-stone-500 font-medium">Live Packaged SKUs</span>
          <p className="text-2xl font-black text-stone-900 mt-1">{storeProducts.length}</p>
          <span className="text-[10px] text-stone-400 font-medium">In Stock & Verified</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-xs text-stone-500 font-medium">Delivery Service Area</span>
          <p className="text-2xl font-black text-purple-600 mt-1">{currentStore?.serviceRadiusKm} KM</p>
          <span className="text-[10px] text-purple-700 font-semibold">GL Bajaj Mathura Cluster</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 justify-between items-center">
        <div className="flex gap-6 text-sm font-bold">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'orders'
                ? 'border-b-2 border-emerald-600 text-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Store Orders ({storeOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`pb-3 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'inventory'
                ? 'border-b-2 border-emerald-600 text-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Product Catalog ({storeProducts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('insights')}
            className={`pb-3 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'insights'
                ? 'border-b-2 border-emerald-600 text-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>AI Demand Forecast</span>
          </button>
        </div>

        {activeTab === 'inventory' && (
          <button
            onClick={handleOpenAddModal}
            className="mb-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Product</span>
          </button>
        )}
      </div>

      {/* Tab 1: Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {storeOrders.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center text-stone-400">
              No orders received yet for this store.
            </div>
          ) : (
            storeOrders.map((order) => {
              const isCancelled = order.orderStatus === 'Cancelled';
              const isDelivered = order.orderStatus === 'Delivered';

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-stone-900">
                          Order #{order.id}
                        </span>
                        <span className="text-xs bg-stone-100 text-stone-700 px-2 py-0.5 rounded font-semibold">
                          {order.distanceKm} km from shop
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            isCancelled
                              ? 'bg-rose-100 text-rose-800'
                              : isDelivered
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                        {isCancelled && order.cancelledBy && (
                          <span className="text-[10px] bg-rose-50 border border-rose-200 text-rose-700 px-1.5 py-0.5 rounded font-semibold">
                            By {order.cancelledBy}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-500 mt-1">
                        Customer: <strong>{order.customerName}</strong> ({order.customerPhone}) • {order.deliveryAddress.locality}
                      </p>
                      {isCancelled && (
                        <p className="text-xs text-rose-600 font-medium mt-1">
                          Cancellation Reason: {order.cancelReason || 'Not specified'}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-black text-stone-900">₹{order.finalTotal}</span>
                      <p className="text-[11px] text-stone-400 uppercase">
                        {order.paymentMethod} • {order.paymentStatus}
                      </p>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {order.items.map((it) => (
                      <div
                        key={it.productId}
                        className="flex items-center gap-2 p-2 bg-stone-50 rounded-xl border border-stone-100 text-xs"
                      >
                        <img src={it.image} alt={it.name} className="h-8 w-8 object-cover rounded-md" />
                        <div className="min-w-0">
                          <p className="font-bold text-stone-800 truncate">{it.name}</p>
                          <p className="text-stone-500 text-[10px]">
                            Qty: {it.quantity} • ₹{it.total}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Action buttons based on status */}
                  <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                    <div>
                      {!isCancelled && !isDelivered && (
                        <button
                          onClick={() => {
                            setCancellingOrder(order);
                            setCancelReason('Out of stock in store warehouse');
                          }}
                          className="text-xs font-bold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer"
                        >
                          Cancel Order (Seller)
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {order.orderStatus === 'Confirmed' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'Processing')}
                          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                        >
                          Start Packaging & Quality Check
                        </button>
                      )}

                      {order.orderStatus === 'Processing' && (
                        <button
                          onClick={() => handleUpdateOrderStatus(order.id, 'Ready for Dispatch')}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                        >
                          Mark Ready for Dispatch
                        </button>
                      )}

                      {order.orderStatus === 'Ready for Dispatch' && (
                        <span className="text-xs font-bold text-stone-500 flex items-center gap-1.5 bg-stone-100 px-3 py-1.5 rounded-lg">
                          <Truck className="h-4 w-4 text-emerald-600" />
                          Awaiting pickup by delivery partner
                        </span>
                      )}

                      {order.orderStatus === 'Out for Delivery' && (
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg">
                          Rider on way to dropoff • OTP protection active
                        </span>
                      )}

                      {order.orderStatus === 'Delivered' && (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg flex items-center gap-1">
                          <CheckCircle2 className="h-4 w-4" /> Delivered & Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Inventory & Expiry */}
      {activeTab === 'inventory' && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-stone-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-stone-900">Packaged Catalog & Stock Management</h3>
              <p className="text-xs text-stone-500">Live prices, stock units, batch expiry tracking, edit and delete</p>
            </div>
            <span className="text-xs text-stone-400 font-mono">{storeProducts.length} Active SKUs</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3">Product</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">MRP / Price</th>
                  <th className="p-3">Live Stock</th>
                  <th className="p-3">Selling Unit</th>
                  <th className="p-3">Expiry Date</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {storeProducts.map((prod) => {
                  const isLowStock = prod.stock <= prod.minStockAlert;

                  return (
                    <tr key={prod.id} className="hover:bg-stone-50/50">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="h-10 w-10 object-cover rounded-lg border border-stone-200 shrink-0"
                          />
                          <div>
                            <p className="font-bold text-stone-900 line-clamp-1">{prod.name}</p>
                            <span className="text-[10px] text-stone-400 font-mono">
                              Brand: {prod.brand} • Batch: {prod.batchNumber}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="bg-stone-100 text-stone-700 px-2 py-0.5 rounded text-[10px] font-semibold">
                          {prod.subcategory}
                        </span>
                      </td>

                      <td className="p-3">
                        <div className="flex items-baseline gap-1">
                          <span className="font-bold text-stone-900">₹{prod.price}</span>
                          <span className="text-[10px] text-stone-400 line-through">₹{prod.mrp}</span>
                        </div>
                      </td>

                      <td className="p-3">
                        <span
                          className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                            isLowStock
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {prod.stock} units
                        </span>
                      </td>

                      <td className="p-3">
                        <span className="text-stone-600">{prod.sellingUnit}</span>
                      </td>

                      <td className="p-3">
                        <span className="font-semibold text-stone-800">{prod.expiryDate}</span>
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleStartEdit(prod)}
                            className="p-1.5 text-stone-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit Product"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod)}
                            className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: AI Demand Forecast */}
      {activeTab === 'insights' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-emerald-900 to-teal-950 text-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="h-4 w-4" />
              <span>Brij Basket Intelligence Engine</span>
            </div>
            <h2 className="text-lg font-black mt-1">Smart Demand Forecasting around G.L. Bajaj Mathura</h2>
            <p className="text-xs text-emerald-200/90 mt-1">
              Real-time velocity analysis on student essentials, snacks, and toiletries in Akbarpur / Chaumuha corridor.
            </p>
          </div>

          {loadingInsights ? (
            <div className="p-8 text-center text-stone-400">Loading AI Business Intelligence...</div>
          ) : insights ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Category Growth */}
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  Category Demand Projection
                </h4>
                <div className="space-y-3">
                  {insights.demandForecast?.map((item: any, i: number) => (
                    <div key={i} className="p-3 bg-stone-50 rounded-xl border border-stone-100 text-xs space-y-1">
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>{item.category}</span>
                        <span className="text-emerald-700">{item.forecast}</span>
                      </div>
                      <p className="text-stone-500 text-[11px]">{item.suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Low Stock Replenishment */}
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  Priority Restock Alerts
                </h4>
                {insights.lowStockItems?.length === 0 ? (
                  <p className="text-xs text-emerald-700 font-semibold">
                    All packaged products are comfortably above minimum stock thresholds.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {insights.lowStockItems?.map((item: any) => (
                      <div
                        key={item.id}
                        className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-rose-900">{item.name}</p>
                          <span className="text-[10px] text-rose-700">
                            Current Stock: {item.stock} • Min Alert: {item.alert}
                          </span>
                        </div>
                        <span className="px-2 py-1 bg-rose-600 text-white rounded-lg font-bold text-[10px]">
                          Replenish
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* --- ADD PRODUCT MODAL --- */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[92vh] flex flex-col">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-emerald-600" />
                <h3 className="font-extrabold text-stone-900 text-base">Add New Packaged Product</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 p-1.5 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {addError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-semibold flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{addError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Product Name *</label>
                  <input
                    type="text"
                    value={addName}
                    onChange={(e) => setAddName(e.target.value)}
                    placeholder="e.g. Haldiram's Kaju Katli (200g)"
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Hindi Name (Optional)</label>
                  <input
                    type="text"
                    value={addHindiName}
                    onChange={(e) => setAddHindiName(e.target.value)}
                    placeholder="e.g. हल्दीराम काजू कतली (200 ग्राम)"
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Brand Name *</label>
                  <input
                    type="text"
                    value={addBrand}
                    onChange={(e) => setAddBrand(e.target.value)}
                    placeholder="e.g. Haldiram's"
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Category *</label>
                  <select
                    value={addCategory}
                    onChange={(e) => {
                      const c = e.target.value as ProductCategory;
                      setAddCategory(c);
                      setAddSubcategory(c === 'Packaged Food' ? 'Snacks & Namkeen' : 'Soaps & Body Wash');
                    }}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none bg-white"
                  >
                    <option value="Packaged Food">Packaged Food</option>
                    <option value="Daily-Use Items">Daily-Use Items</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Subcategory *</label>
                  <select
                    value={addSubcategory}
                    onChange={(e) => setAddSubcategory(e.target.value as ProductSubcategory)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none bg-white"
                  >
                    {addCategory === 'Packaged Food' ? (
                      <>
                        <option value="Biscuits & Cookies">Biscuits & Cookies</option>
                        <option value="Snacks & Namkeen">Snacks & Namkeen</option>
                        <option value="Chocolates & Sweets">Chocolates & Sweets</option>
                        <option value="Instant Noodles & Ready-to-eat">Instant Noodles & Ready-to-eat</option>
                        <option value="Breakfast Cereals">Breakfast Cereals</option>
                        <option value="Packaged Spices & Seasonings">Packaged Spices & Seasonings</option>
                        <option value="Packaged Pulses & Staples">Packaged Pulses & Staples</option>
                        <option value="Packaged Cooking Oils & Ghee">Packaged Cooking Oils & Ghee</option>
                        <option value="Tea, Coffee & Drink Mixes">Tea, Coffee & Drink Mixes</option>
                        <option value="Packaged Dairy & Cold Chain">Packaged Dairy & Cold Chain</option>
                        <option value="Packaged Beverages & Juices">Packaged Beverages & Juices</option>
                      </>
                    ) : (
                      <>
                        <option value="Soaps & Body Wash">Soaps & Body Wash</option>
                        <option value="Toothpaste & Oral Care">Toothpaste & Oral Care</option>
                        <option value="Shampoo & Hair Care">Shampoo & Hair Care</option>
                        <option value="Detergents & Fabric Care">Detergents & Fabric Care</option>
                        <option value="Dishwash & Kitchen Care">Dishwash & Kitchen Care</option>
                        <option value="Household Cleaning Essentials">Household Cleaning Essentials</option>
                        <option value="Packaged Paper & Tissues">Packaged Paper & Tissues</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    value={addPrice}
                    onChange={(e) => setAddPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">MRP (₹) *</label>
                  <input
                    type="number"
                    value={addMrp}
                    onChange={(e) => setAddMrp(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Stock Quantity *</label>
                  <input
                    type="number"
                    value={addStock}
                    onChange={(e) => setAddStock(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Selling Pack Unit *</label>
                  <input
                    type="text"
                    value={addSellingUnit}
                    onChange={(e) => setAddSellingUnit(e.target.value)}
                    placeholder="e.g. 200g Box"
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Batch Expiry Date *</label>
                  <input
                    type="date"
                    value={addExpiryDate}
                    onChange={(e) => setAddExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Packaging Seal Guarantee *</label>
                  <input
                    type="text"
                    value={addPackagingType}
                    onChange={(e) => setAddPackagingType(e.target.value)}
                    placeholder="e.g. Nitrogen Flushed Foil Pouch"
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Product Image URL</label>
                <input
                  type="text"
                  value={addImage}
                  onChange={(e) => setAddImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none"
                />
              </div>
            </div>

            <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-end gap-2">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 border border-stone-300 text-stone-700 rounded-xl font-bold text-xs hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNewProduct}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md"
              >
                Save & Publish Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT PRODUCT MODAL --- */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2">
                <Edit2 className="h-4 w-4 text-emerald-600" />
                <h3 className="font-extrabold text-stone-900 text-base">Edit Product Details</h3>
              </div>
              <button onClick={() => setEditingProduct(null)} className="text-stone-400 hover:text-stone-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-center gap-3">
                <img src={editingProduct.image} alt="" className="h-12 w-12 object-cover rounded-lg" />
                <div>
                  <p className="font-bold text-stone-900">{editingProduct.name}</p>
                  <p className="text-stone-500 text-[11px]">{editingProduct.brand} • {editingProduct.subcategory}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    value={editMrp}
                    onChange={(e) => setEditMrp(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Live Stock Units</label>
                  <input
                    type="number"
                    value={editStock}
                    onChange={(e) => setEditStock(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Expiry Date</label>
                  <input
                    type="date"
                    value={editExpiry}
                    onChange={(e) => setEditExpiry(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Selling Pack Unit</label>
                <input
                  type="text"
                  value={editSellingUnit}
                  onChange={(e) => setEditSellingUnit(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl font-bold"
                />
              </div>
            </div>

            <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-end gap-2">
              <button
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 border border-stone-300 text-stone-700 rounded-xl font-bold text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- SELLER CANCEL ORDER MODAL --- */}
      {cancellingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-rose-50 text-rose-900">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-rose-600" />
                <h3 className="font-extrabold text-sm">Cancel Order #{cancellingOrder.id}</h3>
              </div>
              <button onClick={() => setCancellingOrder(null)} className="text-rose-400 hover:text-rose-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <p className="text-stone-600">
                Cancelling this order will immediately restore reserved product stock to your store catalog and trigger an automatic customer refund.
              </p>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Select Cancellation Reason:</label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none bg-white font-medium"
                >
                  <option value="Item out of stock in warehouse">Item out of stock in warehouse</option>
                  <option value="Store closing early due to emergency">Store closing early due to emergency</option>
                  <option value="Delivery address out of rider reach">Delivery address out of rider reach</option>
                  <option value="Customer requested cancellation via phone">Customer requested cancellation via phone</option>
                </select>
              </div>
            </div>

            <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-end gap-2">
              <button
                onClick={() => setCancellingOrder(null)}
                className="px-4 py-2 border border-stone-300 text-stone-700 rounded-xl font-bold text-xs"
              >
                Go Back
              </button>
              <button
                onClick={handleSellerCancelOrder}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shadow-md"
              >
                Confirm Cancellation & Refund
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- SHOP LOCATION & PIN EDITOR MODAL --- */}
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-emerald-600" />
                <h3 className="font-extrabold text-stone-900 text-base">Edit Shop Address & Pin</h3>
              </div>
              <button onClick={() => setIsLocationModalOpen(false)} className="text-stone-400 hover:text-stone-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 space-y-1">
                <p className="font-bold">Initial Reference Hub:</p>
                <p className="text-[11px] text-blue-800">
                  G.L. Bajaj Group of Institutions, Mathura (27.6472, 77.5517). You can pin your shop's exact physical coordinates anywhere in Mathura.
                </p>
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Shop Name</label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Physical Street Address</label>
                <input
                  type="text"
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  placeholder="e.g. Shop 4, Commercial Arcades, Near GL Bajaj Gate 1"
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Locality / Sector</label>
                <input
                  type="text"
                  value={shopLocality}
                  onChange={(e) => setShopLocality(e.target.value)}
                  placeholder="e.g. G.L. Bajaj Campus Area, Akbarpur, Mathura"
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Latitude Coordinate</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={shopLat}
                    onChange={(e) => setShopLat(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Longitude Coordinate</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={shopLng}
                    onChange={(e) => setShopLng(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Store Contact Phone</label>
                <input
                  type="text"
                  value={shopPhone}
                  onChange={(e) => setShopPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl outline-none"
                />
              </div>
            </div>

            <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-end gap-2">
              <button
                onClick={() => setIsLocationModalOpen(false)}
                className="px-4 py-2 border border-stone-300 text-stone-700 rounded-xl font-bold text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveStoreLocation}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md"
              >
                Save Shop Location
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
