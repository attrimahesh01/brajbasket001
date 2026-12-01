import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  MapPin,
  Navigation,
  Check,
  AlertTriangle,
  X,
  Building,
  ShieldCheck,
  Home,
  Compass,
} from 'lucide-react';
import { MATHURA_LOCATIONS } from '../data/mockData';
import { MathuraLocation } from '../types';
import { calculateHaversineDistanceKm } from '../utils/distance';

export const LocationPickerModal: React.FC = () => {
  const {
    isLocationModalOpen,
    setIsLocationModalOpen,
    currentLocation,
    setCurrentLocation,
    userAddress,
    setUserAddress,
    selectedStore,
    settings,
    showToast,
    language,
  } = useApp();

  const [customFlat, setCustomFlat] = useState(userAddress.flatNumber);
  const [customStreet, setCustomStreet] = useState(userAddress.streetName);
  const [customLandmark, setCustomLandmark] = useState(userAddress.landmark || '');
  const [detectingGps, setDetectingGps] = useState(false);

  if (!isLocationModalOpen) return null;

  const currentStoreLat = selectedStore ? selectedStore.lat : 27.6478;
  const currentStoreLng = selectedStore ? selectedStore.lng : 77.5522;

  const handleSelectPreset = (loc: MathuraLocation) => {
    setCurrentLocation(loc);
    setUserAddress({
      ...userAddress,
      locality: loc.name,
      landmark: loc.landmark,
      lat: loc.lat,
      lng: loc.lng,
      pincode: loc.pincode,
    });

    const dist = calculateHaversineDistanceKm(currentStoreLat, currentStoreLng, loc.lat, loc.lng);
    if (dist <= settings.serviceRadiusKm) {
      showToast(`Selected ${loc.name} (${dist} km away • Eligible for 5 km delivery)`);
    } else {
      showToast(`Warning: ${loc.name} is ${dist} km away (Exceeds strict ${settings.serviceRadiusKm} km limit)`);
    }
  };

  const handleDetectGps = () => {
    setDetectingGps(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setDetectingGps(false);
          const { latitude, longitude } = position.coords;
          // Mathura bounding box rough check or snap to closest Mathura zone
          const distToGLBajaj = calculateHaversineDistanceKm(27.6472, 77.5517, latitude, longitude);
          
          let targetLoc: MathuraLocation;
          if (distToGLBajaj <= 8) {
            targetLoc = {
              id: 'loc-gps-detected',
              name: 'Detected GPS Location (G.L. Bajaj Sector)',
              nameHi: 'मेरा जीपीएस स्थान (जी.एल. बजाज क्षेत्र)',
              landmark: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`,
              lat: latitude,
              lng: longitude,
              pincode: '281406',
              zone: 'G.L. Bajaj Campus Corridor',
            };
          } else {
            // Default to G.L. Bajaj reference center if device coordinates are external
            targetLoc = MATHURA_LOCATIONS[0];
            showToast('GPS mapped to G.L. Bajaj Group of Institutions, Mathura');
          }

          setCurrentLocation(targetLoc);
          setUserAddress({
            ...userAddress,
            locality: targetLoc.name,
            lat: targetLoc.lat,
            lng: targetLoc.lng,
          });
        },
        (error) => {
          setDetectingGps(false);
          // Fallback to G.L. Bajaj Group of Institutions
          showToast('GPS default set to G.L. Bajaj Group of Institutions, Mathura');
          handleSelectPreset(MATHURA_LOCATIONS[0]);
        },
        { timeout: 5000 }
      );
    } else {
      setDetectingGps(false);
      showToast('Geolocation not available in browser');
    }
  };

  const handleSaveAddress = () => {
    setUserAddress({
      ...userAddress,
      flatNumber: customFlat,
      streetName: customStreet,
      landmark: customLandmark,
    });
    setIsLocationModalOpen(false);
    showToast('Delivery address updated');
  };

  const currentDist = calculateHaversineDistanceKm(
    currentStoreLat,
    currentStoreLng,
    currentLocation.lat,
    currentLocation.lng
  );
  const isWithinRadius = currentDist <= settings.serviceRadiusKm;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-stone-100 flex items-center justify-between bg-stone-50/60">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-stone-900">
                {language === 'hi' ? 'मथुरा में डिलीवरी स्थान चुनें' : 'Select Delivery Location in Mathura'}
              </h2>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Strict 5.0 km hyperlocal service radius enforced for freshness & speed.
            </p>
          </div>
          <button
            onClick={() => setIsLocationModalOpen(false)}
            className="text-stone-400 hover:text-stone-600 p-1.5 rounded-lg hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Status Banner */}
        <div
          className={`px-5 py-3 border-b flex items-center justify-between text-xs font-semibold ${
            isWithinRadius
              ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
              : 'bg-rose-50 border-rose-100 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {isWithinRadius ? (
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
            )}
            <span>
              {isWithinRadius
                ? `Eligible: ${currentDist} km away from fulfillment store (within 5 km radius)`
                : `Ineligible: ${currentDist} km away exceeds strict 5 km radius limit!`}
            </span>
          </div>
          <span className="font-mono font-bold">{currentDist} km</span>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Detect GPS Button */}
          <button
            onClick={handleDetectGps}
            disabled={detectingGps}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl border-2 border-dashed border-emerald-500 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-800 font-bold text-xs transition-colors cursor-pointer"
          >
            <Navigation className={`h-4 w-4 text-emerald-600 ${detectingGps ? 'animate-spin' : ''}`} />
            <span>
              {detectingGps
                ? 'Detecting Location...'
                : language === 'hi'
                ? 'जीपीएस से वर्तमान स्थान चुनें'
                : 'Use My Current GPS Location in Mathura'}
            </span>
          </button>

          {/* Quick Mathura Localities */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                Popular Mathura Neighborhoods
              </span>
              <span className="text-[11px] text-stone-500">5 km Radius Verified</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {MATHURA_LOCATIONS.map((loc) => {
                const isSelected = loc.id === currentLocation.id;
                const distance = calculateHaversineDistanceKm(
                  currentStoreLat,
                  currentStoreLng,
                  loc.lat,
                  loc.lng
                );
                const eligible = distance <= settings.serviceRadiusKm;

                return (
                  <div
                    key={loc.id}
                    onClick={() => handleSelectPreset(loc)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-600/20'
                        : eligible
                        ? 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                        : 'border-rose-200 bg-rose-50/30 hover:bg-rose-50/50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-stone-900">
                            {language === 'hi' ? loc.nameHi : loc.name}
                          </p>
                          {isSelected && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                        </div>
                        <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">{loc.landmark}</p>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                          eligible
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {distance} km
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Address Details Form */}
          <div className="border-t border-stone-100 pt-4 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400 block">
              House / Apartment & Delivery Details
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-stone-600 block mb-1">
                  Flat / House / Floor No.
                </label>
                <input
                  type="text"
                  value={customFlat}
                  onChange={(e) => setCustomFlat(e.target.value)}
                  placeholder="e.g. B-12, 1st Floor"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-stone-600 block mb-1">
                  Street / Area / Colony
                </label>
                <input
                  type="text"
                  value={customStreet}
                  onChange={(e) => setCustomStreet(e.target.value)}
                  placeholder="e.g. Bank Colony, Near Goverdhan Chauraha"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-stone-600 block mb-1">
                Nearby Landmark (Optional)
              </label>
              <input
                type="text"
                value={customLandmark}
                onChange={(e) => setCustomLandmark(e.target.value)}
                placeholder="e.g. Opposite Krishna Public School, Near Water Tank"
                className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-between">
          <div className="text-xs text-stone-500">
            Current Locality: <strong className="text-stone-800">{currentLocation.name}</strong>
          </div>
          <button
            onClick={handleSaveAddress}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md transition-all ${
              isWithinRadius
                ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-700/20'
                : 'bg-rose-600 hover:bg-rose-700 shadow-rose-700/20'
            }`}
          >
            {isWithinRadius ? 'Confirm Address & Shop' : 'Confirm Anyway (Outside 5km)'}
          </button>
        </div>
      </div>
    </div>
  );
};
