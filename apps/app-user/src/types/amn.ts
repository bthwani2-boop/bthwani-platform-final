import { colors } from '../../../lib/tokens';

/**
 * AMN (Safe Taxi) Types
 */

export type TripStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';
export type QuoteStatus = 'pending' | 'accepted' | 'rejected' | 'expired';

export interface AmnPlace {
  id: string;
  name: string;
  nameAr: string;
  address: string;
  addressAr: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  type?: 'pickup' | 'dropoff';
}

export interface AmnQuote {
  id: string;
  pickupLocation: AmnPlace;
  dropoffLocation: AmnPlace;
  estimatedDistance: number;
  estimatedDuration: number;
  estimatedPrice: number;
  currency: string;
  status: QuoteStatus;
  expiresAt: string;
  createdAt: string;
}

export interface AmnTrip {
  id: string;
  tripNumber: string;
  quoteId: string;
  pickupLocation: AmnPlace;
  dropoffLocation: AmnPlace;
  captainId?: string;
  captainName?: string;
  captainNameAr?: string;
  captainPhone?: string;
  captainRating?: number;
  status: TripStatus;
  estimatedDistance: number;
  actualDistance?: number;
  estimatedDuration: number;
  actualDuration?: number;
  estimatedPrice: number;
  actualPrice?: number;
  currency: string;
  paymentMethod?: string;
  paymentStatus?: 'pending' | 'paid' | 'refunded';
  startedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AmnRide {
  id: string;
  tripId: string;
  tripNumber: string;
  pickupLocation: AmnPlace;
  dropoffLocation: AmnPlace;
  status: TripStatus;
  price: number;
  currency: string;
  rating?: number;
  createdAt: string;
}

export interface CreateQuoteRequest {
  pickupLocation: {
    name: string;
    nameAr: string;
    address: string;
    addressAr: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  dropoffLocation: {
    name: string;
    nameAr: string;
    address: string;
    addressAr: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
}

export interface CreateTripRequest {
  quoteId: string;
  paymentMethod?: string;
}

export interface RateTripRequest {
  rating: number;
  comment?: string;
}

export interface TrackingInfo {
  tripId: string;
  captainLocation?: {
    lat: number;
    lng: number;
  };
  status: TripStatus;
  estimatedArrival?: number;
  currentStep?: string;
}
