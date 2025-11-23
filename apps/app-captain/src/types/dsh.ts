import { colors } from '../../../lib/tokens';

/**
 * DSH (Delivery & Shopping) Types for Captain
 */

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customerId: string;
  customerName?: string;
  customerPhone?: string;
  pickupAddress: Address;
  deliveryAddress: Address;
  totalAmount: number;
  deliveryFee: number;
  currency: string;
  estimatedDistance?: number;
  estimatedDuration?: number;
  createdAt: string;
  acceptedAt?: string;
  pickedUpAt?: string;
  deliveredAt?: string;
}

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'picked_up'
  | 'in_transit'
  | 'delivered'
  | 'completed'
  | 'cancelled';

export interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  district?: string;
  building?: string;
  floor?: string;
  apartment?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface OrderTracking {
  orderId: string;
  currentLocation?: {
    lat: number;
    lng: number;
  };
  status: OrderStatus;
  estimatedArrival?: string;
  route?: Array<{
    lat: number;
    lng: number;
  }>;
}

export interface ChatMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderType: 'customer' | 'partner' | 'captain' | 'support';
  senderName?: string;
  content: string;
  encrypted: boolean;
  readAt?: string;
  createdAt: string;
}

export interface OrderActionRequest {
  reason?: string;
  notes?: string;
}

export interface SendMessageRequest {
  content: string;
}

export interface PODVerificationRequest {
  code: string;
  signature?: string;
  photo?: string;
}
