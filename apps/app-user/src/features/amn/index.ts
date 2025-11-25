/**
 * AMN Feature Module
 * تاكسي آمن
 * 
 * هذا الـ module يجمع كل ما يتعلق بـ AMN في مكان واحد
 */

// Types
export * from '../../types/amn';

// Store
export { useAmnStore } from '../../store/amnStore';

// Service
export { amnService } from '../../services/amn/amnService';

// Constants
export const AMN_CONFIG = {
  /** الحد الأدنى للأجرة */
  MIN_FARE: 500,
  /** سعر الكيلومتر (ر.ي) */
  PRICE_PER_KM: 200,
  /** سعر الدقيقة (ر.ي) */
  PRICE_PER_MINUTE: 50,
  /** رسوم البدء */
  BASE_FARE: 300,
  /** فترة تحديث موقع الكابتن (مللي ثانية) */
  LOCATION_UPDATE_INTERVAL: 5000,
  /** مدة صلاحية التسعير (دقيقة) */
  QUOTE_VALIDITY_MINUTES: 10,
  /** الحد الأقصى لانتظار الكابتن (دقيقة) */
  MAX_CAPTAIN_WAIT_TIME: 15,
} as const;

// Trip Status
export const AMN_TRIP_STATUS = {
  REQUESTED: 'requested',
  ACCEPTED: 'accepted',
  CAPTAIN_ARRIVING: 'captain_arriving',
  CAPTAIN_ARRIVED: 'captain_arrived',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

// Vehicle Types
export const AMN_VEHICLE_TYPES = [
  { id: 'sedan', nameAr: 'سيدان', nameEn: 'Sedan', icon: '🚗', multiplier: 1.0 },
  { id: 'suv', nameAr: 'دفع رباعي', nameEn: 'SUV', icon: '🚙', multiplier: 1.3 },
  { id: 'van', nameAr: 'فان', nameEn: 'Van', icon: '🚐', multiplier: 1.5 },
] as const;

// Helpers
export const isActiveTrip = (status: string): boolean => {
  const activeStatuses = [
    AMN_TRIP_STATUS.REQUESTED,
    AMN_TRIP_STATUS.ACCEPTED,
    AMN_TRIP_STATUS.CAPTAIN_ARRIVING,
    AMN_TRIP_STATUS.CAPTAIN_ARRIVED,
    AMN_TRIP_STATUS.IN_PROGRESS,
  ];
  return activeStatuses.includes(status as any);
};

export const getTripProgress = (status: string): number => {
  const progressMap: Record<string, number> = {
    [AMN_TRIP_STATUS.REQUESTED]: 10,
    [AMN_TRIP_STATUS.ACCEPTED]: 25,
    [AMN_TRIP_STATUS.CAPTAIN_ARRIVING]: 40,
    [AMN_TRIP_STATUS.CAPTAIN_ARRIVED]: 50,
    [AMN_TRIP_STATUS.IN_PROGRESS]: 75,
    [AMN_TRIP_STATUS.COMPLETED]: 100,
  };
  return progressMap[status] || 0;
};

export const calculateFare = (
  distanceKm: number,
  durationMinutes: number,
  vehicleMultiplier = 1.0
): number => {
  const baseFare = AMN_CONFIG.BASE_FARE;
  const distanceFare = distanceKm * AMN_CONFIG.PRICE_PER_KM;
  const timeFare = durationMinutes * AMN_CONFIG.PRICE_PER_MINUTE;
  const total = (baseFare + distanceFare + timeFare) * vehicleMultiplier;
  return Math.max(total, AMN_CONFIG.MIN_FARE);
};

export const formatDuration = (minutes: number, locale: 'ar' | 'en' = 'ar'): string => {
  if (minutes < 60) {
    return locale === 'ar' ? `${minutes} دقيقة` : `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (locale === 'ar') {
    return mins > 0 ? `${hours} ساعة و ${mins} دقيقة` : `${hours} ساعة`;
  }
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

export const formatDistance = (km: number, locale: 'ar' | 'en' = 'ar'): string => {
  if (km < 1) {
    const meters = Math.round(km * 1000);
    return locale === 'ar' ? `${meters} متر` : `${meters}m`;
  }
  return locale === 'ar' ? `${km.toFixed(1)} كم` : `${km.toFixed(1)} km`;
};

