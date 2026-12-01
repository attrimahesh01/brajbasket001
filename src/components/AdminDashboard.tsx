import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Shield,
  Sliders,
  DollarSign,
  Package,
  Store,
  Truck,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Save,
} from 'lucide-react';
import { OrderStatus } from '../types';

export const AdminDashboard: React.FC = () => {
  const {
    settings,
    updateSettings,
    stores,
    orders,
    products,
    cancelOrder,
    refreshOrders,
    showToast,
  } = useApp();

  const [radiusSlider, setRadiusSlider] = useState<number>(settings.serviceRadiusKm);
  const [minOrderInput, setMinOrderInput] = useState<number>(settings.minOrderValue);
  const [freeDelThreshold, setFreeDelThreshold] = useState<number>(settings.freeDeliveryThreshold);
  const [baseFeeInput, setBaseFeeInput] = useState<number>(settings.baseDeliveryFee);
  const [isSaving, setIsSaving] = useState(false);

  const totalGMV = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + o.finalTotal, 0);

  const handleSaveSettings = async () => {
    setIsSaving(true);
    await updateSettings({
      serviceRadiusKm: radiusSlider,
      minOrderValue: minOrderInput,
      freeDeliveryThreshold: freeDelThreshold,
      baseDeliveryFee: baseFeeInput,
    });
    setIsSaving(false);
  };

  const handleRefund = async (orderId: string) => {
    const confirm = window.confirm(`Initiate immediate admin refund for order #${orderId}?`);
    if (confirm) {
      await cancelOrder(orderId, 'admin', 'Admin cancelled and refunded');
      await refreshOrders();
      showToast(`Order #${orderId} refunded successfully`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Admin Title */}
      <div className="bg-stone-900 text-white rounded-2xl p-6 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-purple-400" />
            <h1 className="text-xl font-extrabold">Brij Basket Marketplace Admin</h1>
          </div>
          <p className="text-xs text-stone-400 mt-1">
            Central operations for Mathura hyperlocal delivery radius, fee thresholds & merchants.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-stone-800 px-3.5 py-1.5 rounded-xl border border-stone-700 text-xs font-mono">
          <span className="text-stone-400">Current Radius:</span>
          <span className="font-bold text-amber-400">{settings.serviceRadiusKm} KM</span>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-xs text-stone-500 font-medium">Total Platform GMV</span>
          <p className="text-2xl font-black text-stone-900 mt-1">₹{totalGMV}</p>
          <span className="text-[10px] text-emerald-600 font-bold">+18% growth this week</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-xs text-stone-500 font-medium">Total Orders Placed</span>
          <p className="text-2xl font-black text-stone-900 mt-1">{orders.length}</p>
          <span className="text-[10px] text-stone-400 font-medium">Hyperlocal Mathura runs</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-xs text-stone-500 font-medium">Active Partner Stores</span>
          <p className="text-2xl font-black text-stone-900 mt-1">{stores.length}</p>
          <span className="text-[10px] text-stone-400 font-medium">Krishna Nagar, Holi Gate, etc.</span>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <span className="text-xs text-stone-500 font-medium">Total Verified Packaged SKUs</span>
          <p className="text-2xl font-black text-stone-900 mt-1">{products.length}</p>
          <span className="text-[10px] text-emerald-600 font-bold">100% Sealed & Expiry Tracked</span>
        </div>
      </div>

      {/* Strict 5 KM Radius & Delivery Settings Configuration Form */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-emerald-600" />
            <h3 className="font-extrabold text-stone-900 text-sm sm:text-base">
              Hyperlocal Delivery Radius & Fee Configuration
            </h3>
          </div>
          <button
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{isSaving ? 'Updating...' : 'Save Settings'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Radius Slider */}
          <div className="space-y-3 p-4 bg-stone-50 rounded-2xl border border-stone-200/80">
            <div className="flex justify-between items-center">
              <div>
                <label className="text-xs font-bold text-stone-900 block">
                  Service Radius Barrier (KM)
                </label>
                <span className="text-[11px] text-stone-500">
                  Initial requirement: strict 5.0 km default in Mathura
                </span>
              </div>
              <span className="text-xl font-black font-mono text-emerald-700 bg-emerald-100 px-3 py-1 rounded-xl">
                {radiusSlider.toFixed(1)} km
              </span>
            </div>

            <input
              type="range"
              min="1.0"
              max="10.0"
              step="0.5"
              value={radiusSlider}
              onChange={(e) => setRadiusSlider(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400 font-mono">
              <span>1.0 km (Micro-hyperlocal)</span>
              <span className="font-bold text-stone-700">5.0 km (Standard)</span>
              <span>10.0 km (Suburban)</span>
            </div>
          </div>

          {/* Pricing Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <label className="text-[11px] font-semibold text-stone-600 block mb-1">
                Min Order (₹)
              </label>
              <input
                type="number"
                value={minOrderInput}
                onChange={(e) => setMinOrderInput(Number(e.target.value))}
                className="w-full text-xs font-bold px-2 py-1.5 bg-white rounded-lg border border-stone-300"
              />
            </div>

            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <label className="text-[11px] font-semibold text-stone-600 block mb-1">
                Base Fee (₹)
              </label>
              <input
                type="number"
                value={baseFeeInput}
                onChange={(e) => setBaseFeeInput(Number(e.target.value))}
                className="w-full text-xs font-bold px-2 py-1.5 bg-white rounded-lg border border-stone-300"
              />
            </div>

            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <label className="text-[11px] font-semibold text-stone-600 block mb-1">
                Free Delivery Above (₹)
              </label>
              <input
                type="number"
                value={freeDelThreshold}
                onChange={(e) => setFreeDelThreshold(Number(e.target.value))}
                className="w-full text-xs font-bold px-2 py-1.5 bg-white rounded-lg border border-stone-300"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Orders Audit & Refund Management Table */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-stone-100 flex items-center justify-between">
          <h3 className="font-bold text-sm text-stone-900">Platform Orders Audit & Refund Console</h3>
          <span className="text-xs text-stone-400 font-mono">{orders.length} Total Records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3">Order ID</th>
                <th className="p-3">Store</th>
                <th className="p-3">Customer & Location</th>
                <th className="p-3">Distance</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-stone-50/50">
                  <td className="p-3 font-mono font-bold text-stone-900">{o.id}</td>
                  <td className="p-3 font-medium text-stone-800">{o.storeName}</td>
                  <td className="p-3">
                    <p className="font-bold text-stone-900">{o.customerName}</p>
                    <span className="text-[10px] text-stone-500">{o.deliveryAddress.locality}</span>
                  </td>
                  <td className="p-3 font-mono font-bold text-emerald-800">{o.distanceKm} km</td>
                  <td className="p-3 font-bold text-stone-900">₹{o.finalTotal}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        o.orderStatus === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : o.orderStatus === 'Cancelled'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {o.orderStatus}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    {o.orderStatus !== 'Cancelled' ? (
                      <button
                        onClick={() => handleRefund(o.id)}
                        className="px-2.5 py-1 text-[10px] font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                      >
                        Refund / Cancel
                      </button>
                    ) : (
                      <span className="text-[10px] text-stone-400 font-mono">Refunded</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
