import { colors } from '../../../lib/tokens';

/**
 * ARB (Escrow & Bookings) Types
 */

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'disputed';
export type EscrowStatus = 'pending' | 'held' | 'released' | 'refunded';

export interface ArbOffer {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  price: number;
  currency: string;
  depositAmount: number;
  category?: string;
  providerId: string;
  providerName: string;
  providerNameAr: string;
  images?: string[];
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface ArbBooking {
  id: string;
  bookingNumber: string;
  offerId: string;
  offerTitle: string;
  offerTitleAr: string;
  providerId: string;
  providerName: string;
  providerNameAr: string;
  customerId: string;
  customerName: string;
  status: BookingStatus;
  price: number;
  currency: string;
  depositAmount: number;
  escrowStatus: EscrowStatus;
  paymentMethod?: string;
  paymentStatus?: 'pending' | 'paid' | 'refunded';
  scheduledDate?: string;
  completedDate?: string;
  cancelledDate?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface ArbMessage {
  id: string;
  bookingId: string;
  senderId: string;
  senderName: string;
  senderType: 'provider' | 'customer';
  message: string;
  encrypted: boolean;
  read: boolean;
  timestamp: string;
}

export interface CreateBookingRequest {
  offerId: string;
  depositAmount: number;
  paymentMethod?: string;
  scheduledDate?: string;
  metadata?: Record<string, any>;
}

export interface SendMessageRequest {
  message: string;
}
