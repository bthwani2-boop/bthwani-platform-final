import { colors } from '../../../lib/tokens';

/**
 * AMN (Safe Taxi) Types for Captain
 */

export interface Trip {
  id: string;
  tripNumber: string;
  status: TripStatus;
  customerId: string;
  customerName?: string;
  customerPhone?: string;
  pickupLocation: Location;
  dropoffLocation: Location;
  fare: number;
  currency: string;
  estimatedDistance?: number;
  estimatedDuration?: number;
  actualDistance?: number;
  actualDuration?: number;
  createdAt: string;
  acceptedAt?: string;
  startedAt?: string;
  completedAt?: string;
}

export type TripStatus =
  | 'pending'
  | 'accepted'
  | 'started'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface Location {
  lat: number;
  lng: number;
  address?: string;
  name?: string;
}

export interface TripTracking {
  tripId: string;
  currentLocation?: Location;
  status: TripStatus;
  estimatedArrival?: string;
  route?: Location[];
}

export interface Quote {
  id: string;
  pickupLocation: Location;
  dropoffLocation: Location;
  estimatedFare: number;
  estimatedDistance: number;
  estimatedDuration: number;
  currency: string;
  expiresAt: string;
}

export interface TripActionRequest {
  reason?: string;
  notes?: string;
}
