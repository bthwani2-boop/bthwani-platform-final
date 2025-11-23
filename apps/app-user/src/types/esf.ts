import { colors } from '../../../lib/tokens';

/**
 * ESF (Blood Donation) Types
 */

export type RequestStatus = 'active' | 'matched' | 'completed' | 'cancelled';
export type AvailabilityStatus = 'available' | 'unavailable' | 'busy';

export interface EsfRequest {
  id: string;
  bloodType: string;
  quantity: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  location?: {
    city: string;
    region: string;
    hospital?: string;
  };
  notes?: string;
  notesAr?: string;
  status: RequestStatus;
  requesterId: string;
  requesterName: string;
  requesterNameAr: string;
  createdAt: string;
  updatedAt: string;
}

export interface EsfMatch {
  id: string;
  requestId: string;
  donorId: string;
  donorName: string;
  donorNameAr: string;
  bloodType: string;
  location?: {
    city: string;
    region: string;
  };
  availability: AvailabilityStatus;
  rating?: number;
  createdAt: string;
}

export interface EsfMessage {
  id: string;
  matchId: string;
  senderId: string;
  senderName: string;
  senderType: 'requester' | 'donor';
  message: string;
  encrypted: boolean;
  read: boolean;
  timestamp: string;
}

export interface CreateRequestRequest {
  bloodType: string;
  quantity: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  location?: {
    city: string;
    region: string;
    hospital?: string;
  };
  notes?: string;
  notesAr?: string;
}

export interface UpdateAvailabilityRequest {
  status: AvailabilityStatus;
  bloodTypes?: string[];
  location?: {
    city: string;
    region: string;
  };
}

export interface SendMessageRequest {
  message: string;
}
