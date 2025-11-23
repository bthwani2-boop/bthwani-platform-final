import { colors } from '../../../lib/tokens';

/**
 * SND (On-demand Services) Types
 */

export type RequestStatus =
  | 'pending'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled';
export type RequestType = 'instant' | 'scheduled';

export interface SndRequest {
  id: string;
  requestNumber: string;
  type: RequestType;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  category?: string;
  location: {
    address: string;
    addressAr: string;
    city: string;
    region: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  scheduledAt?: string;
  status: RequestStatus;
  providerId?: string;
  providerName?: string;
  providerNameAr?: string;
  estimatedPrice?: number;
  actualPrice?: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  cancelledAt?: string;
}

export interface TrackingInfo {
  requestId: string;
  status: RequestStatus;
  providerLocation?: {
    lat: number;
    lng: number;
  };
  estimatedArrival?: number;
  currentStep?: string;
}

export interface CreateRequestRequest {
  type: RequestType;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  category?: string;
  location: {
    address: string;
    addressAr: string;
    city: string;
    region: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  scheduledAt?: string;
}
