import { colors } from '../../../lib/tokens';

/**
 * ARB (Escrow & Bookings) Types for Partner
 */

export interface Booking {
  id: string;
  bookingNumber: string;
  status: BookingStatus;
  customerId: string;
  customerName?: string;
  customerPhone?: string;
  serviceType: string;
  serviceDetails?: Record<string, unknown>;
  amount: number;
  currency: string;
  escrowStatus: EscrowStatus;
  scheduledAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  chatMessages?: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type EscrowStatus = 'pending' | 'held' | 'released' | 'captured' | 'refunded';

export interface Offer {
  id: string;
  bookingId: string;
  partnerId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'accepted' | 'rejected';
  expiresAt: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  bookingId: string;
  senderId: string;
  senderType: 'customer' | 'partner' | 'support';
  senderName?: string;
  content: string;
  encrypted: boolean;
  readAt?: string;
  createdAt: string;
}

export interface BookingActionRequest {
  reason?: string;
  notes?: string;
}

export interface SendMessageRequest {
  content: string;
}
