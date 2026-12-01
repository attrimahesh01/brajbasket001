import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Bike,
  Navigation,
  KeyRound,
  CheckCircle2,
  Phone,
  MapPin,
  Clock,
  DollarSign,
  AlertCircle,
  ShieldCheck,
  Power,
} from 'lucide-react';
import { Order } from '../types';

export const DeliveryPartnerApp: React.FC = () => {
  const { orders, verifyDeliveryOtp, refreshOrders, showToast } = useApp();

  const [isOnline, setIsOnline] = useState(true);
  const [activeTab, setActiveTab] = useState<'runs' | 'earnings'>('runs');
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  // Active delivery runs ready or out for delivery
  const assignedRuns = orders.filter(
    (o) =>
      o.orderStatus === 'Ready for Dispatch' ||
      o.orderStatus === 'Out for Delivery' ||
      o.orderStatus === 'Processing'
  );

  const completedRuns = orders.filter((o) => o.orderStatus === 'Delivered');
  const totalEarnings = completedRuns.length * 35; // ₹35 per verified 5km drop

  const handleOtpChange = (orderId: string, value: string) => {
    setOtpInputs((prev) => ({ ...prev, [orderId]: value }));
  };

  const handlePickupRun = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Out for Delivery' }),
      });
      if (res.ok) {
        await refreshOrders();
        showToast(`Order #${orderId} picked up! Rider is now Out for Delivery.`);
      }
    } catch (e) {
      showToast('Error updating pickup');
    }
  };

  const handleVerifyOtp = async (orderId: string) => {
    const otp = otpInputs[orderId];
    if (!otp || otp.length < 4) {
      showToast('Please enter the full 4-digit customer OTP');
      return;
    }

    setVerifyingId(orderId);
    const res = await verifyDeliveryOtp(orderId, otp);
    setVerifyingId(null);

    if (res.success) {
      showToast('Delivery OTP verified! ₹35 added to today earnings.');
    } else {
      showToast(res.error || 'Incorrect OTP. Ask customer to verify screen.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      {/* Top Rider Header */}
      <div className="bg-stone-900 text-white rounded-2xl p-5 shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
            <Bike className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold">Ramesh Sharma</h2>
              <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2 py-0.5 rounded-full font-bold">
                Hero Splendor (UP 85 AZ 4912)
              </span>
            </div>
            <p className="text-xs text-stone-400 mt-0.5">
              Service Zone: Central Mathura & Krishna Nagar Corridor (5 KM Radius)
            </p>
          </div>
        </div>

        {/* Online / Offline switch */}
        <button
          onClick={() => {
            setIsOnline(!isOnline);
            showToast(isOnline ? 'You are now Offline' : 'You are now Online & Available for Deliveries');
          }}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            isOnline
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 shadow-md'
              : 'bg-stone-800 text-stone-400 border border-stone-700'
          }`}
        >
          <Power className="h-3.5 w-3.5" />
          <span>{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
        </button>
      </div>

      {/* Rider Tab switcher */}
      <div className="flex border-b border-stone-200 gap-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('runs')}
          className={`pb-3 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'runs'
              ? 'border-b-2 border-blue-600 text-blue-800'
              : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <Bike className="h-4 w-4" />
          <span>Active Delivery Runs ({assignedRuns.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('earnings')}
          className={`pb-3 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'earnings'
              ? 'border-b-2 border-blue-600 text-blue-800'
              : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <DollarSign className="h-4 w-4" />
          <span>Earnings & Trip History</span>
        </button>
      </div>

      {/* Tab 1: Active Runs */}
      {activeTab === 'runs' && (
        <div className="space-y-4">
          {!isOnline && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>You are currently offline. Switch to ONLINE at the top to receive new orders.</span>
            </div>
          )}

          {assignedRuns.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center text-stone-400">
              No active runs assigned right now. Standby near Krishna Nagar or Holi Gate.
            </div>
          ) : (
            assignedRuns.map((order) => {
              const isOutForDelivery = order.orderStatus === 'Out for Delivery';
              const isReadyForPickup = order.orderStatus === 'Ready for Dispatch';

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-stone-900">
                          Run #{order.id}
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            isOutForDelivery
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </div>
                      <span className="text-xs text-stone-500 mt-0.5 block">
                        Calculated Trip Distance: <strong>{order.distanceKm} km</strong>
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-black text-emerald-700">₹35.00 Payout</span>
                      <span className="text-[10px] text-stone-400 block">5km Neighborhood Rate</span>
                    </div>
                  </div>

                  {/* Pickup & Drop Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {/* Pickup Shop */}
                    <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/80 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                        1. Pickup Point (Store)
                      </span>
                      <p className="font-bold text-stone-900">{order.storeName}</p>
                      <p className="text-stone-500 text-[11px]">{order.storeAddress}</p>
                      <a
                        href={`tel:${order.storePhone}`}
                        className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold mt-1"
                      >
                        <Phone className="h-3 w-3" /> Call Shop ({order.storePhone})
                      </a>
                    </div>

                    {/* Dropoff Customer */}
                    <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/80 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        2. Dropoff Destination (Customer)
                      </span>
                      <p className="font-bold text-stone-900">{order.customerName}</p>
                      <p className="text-stone-500 text-[11px]">
                        {order.deliveryAddress.flatNumber}, {order.deliveryAddress.streetName}, {order.deliveryAddress.locality}
                      </p>
                      <p className="text-stone-400 text-[10px]">
                        Note: {order.deliveryInstructions || 'Standard handover'}
                      </p>
                      <a
                        href={`tel:${order.customerPhone}`}
                        className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold mt-1"
                      >
                        <Phone className="h-3 w-3" /> Call Customer ({order.customerPhone})
                      </a>
                    </div>
                  </div>

                  {/* Rider Action Controls */}
                  <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                    {isReadyForPickup && (
                      <button
                        onClick={() => handlePickupRun(order.id)}
                        className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Confirm Store Pickup & Start Bike Run</span>
                      </button>
                    )}

                    {isOutForDelivery && (
                      <div className="w-full flex flex-col sm:flex-row items-center gap-2">
                        <div className="flex-1 flex items-center gap-2 w-full">
                          <input
                            type="text"
                            maxLength={4}
                            value={otpInputs[order.id] || ''}
                            onChange={(e) => handleOtpChange(order.id, e.target.value)}
                            placeholder="Enter 4-digit Customer OTP"
                            className="flex-1 bg-stone-50 border border-stone-300 text-xs px-3 py-2 rounded-xl font-mono text-center tracking-widest font-black uppercase outline-none focus:border-emerald-500"
                          />
                          <button
                            disabled={verifyingId === order.id}
                            onClick={() => handleVerifyOtp(order.id)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer whitespace-nowrap"
                          >
                            {verifyingId === order.id ? 'Verifying...' : 'Verify OTP & Complete'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Earnings & History */}
      {activeTab === 'earnings' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-stone-500">Today's Payout Balance</span>
              <p className="text-3xl font-black text-stone-900 mt-1">₹{totalEarnings}</p>
              <span className="text-[11px] text-emerald-700 font-bold">
                {completedRuns.length} completed 5km trips • Direct UPI transfer every midnight
              </span>
            </div>

            <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <DollarSign className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
            <div className="p-4 border-b border-stone-100 font-bold text-xs uppercase tracking-wider text-stone-400">
              Completed Trips Log
            </div>
            {completedRuns.length === 0 ? (
              <div className="p-6 text-center text-xs text-stone-400">No completed deliveries yet today.</div>
            ) : (
              <div className="divide-y divide-stone-100">
                {completedRuns.map((c) => (
                  <div key={c.id} className="p-4 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-stone-900">Run #{c.id}</p>
                      <p className="text-stone-500 text-[11px]">
                        {c.storeName} → {c.deliveryAddress.locality} ({c.distanceKm} km)
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-emerald-700 text-sm">+₹35.00</span>
                      <span className="text-[10px] text-stone-400 block font-mono">OTP Verified</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
