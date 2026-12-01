import { DeliveryEligibilityResult, Store } from '../types';

/**
 * Calculates the great-circle distance between two coordinates in kilometers using Haversine formula
 */
export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 10) / 10; // 1 decimal place e.g. 2.4 km
}

/**
 * Validates delivery eligibility for a store and customer coordinate
 */
export function evaluateStoreDeliveryEligibility(
  store: Store,
  customerLat: number,
  customerLng: number,
  serviceRadiusLimitKm: number = 5.0,
  subtotal: number = 0,
  freeDeliveryThreshold: number = 399
): DeliveryEligibilityResult {
  const distanceKm = calculateHaversineDistanceKm(store.lat, store.lng, customerLat, customerLng);
  const effectiveRadius = Math.min(store.serviceRadiusKm || 5.0, serviceRadiusLimitKm);
  const isEligible = distanceKm <= effectiveRadius;

  let estimatedTimeMin = 20;
  if (distanceKm <= 1.5) {
    estimatedTimeMin = 18;
  } else if (distanceKm <= 3.0) {
    estimatedTimeMin = 25;
  } else if (distanceKm <= 5.0) {
    estimatedTimeMin = 32;
  } else {
    estimatedTimeMin = Math.round(distanceKm * 7);
  }

  let deliveryFee = 20;
  if (subtotal >= freeDeliveryThreshold) {
    deliveryFee = 0;
  } else if (distanceKm <= 2.0) {
    deliveryFee = 15;
  } else {
    deliveryFee = 25;
  }

  return {
    isEligible,
    distanceKm,
    storeId: store.id,
    storeName: store.name,
    serviceRadiusKm: effectiveRadius,
    estimatedTimeMin,
    deliveryFee,
    freeDeliveryThreshold,
    reason: isEligible
      ? `Eligible: Store is ${distanceKm} km away (within strict ${effectiveRadius} km limit)`
      : `Delivery not available: Address is ${distanceKm} km away, exceeding ${effectiveRadius} km service radius from ${store.name}`,
  };
}
