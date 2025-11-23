import { colors } from '../../../lib/tokens';

/**
 * DSH (Delivery & Shopping) Types
 */

export type OrderStatus =
  | 'pending'
  | 'quote_requested'
  | 'quote_received'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'picked_up'
  | 'in_transit'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'rejected';

export type DeliveryChannel = 'platform' | 'pickup' | 'partner';

export type PaymentMethod = 'wallet' | 'cash' | 'card';

export interface DshQuote {
  id: string;
  orderId?: string;
  total: number;
  deliveryFee: number;
  itemsFee: number;
  currency: string;
  estimatedDeliveryTime?: number; // minutes
  expiresAt: string;
}

export interface DshOrderItem {
  id: string;
  productId: string;
  productName: string;
  productNameAr: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  imageUrl?: string;
}

export interface DshOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  channel: DeliveryChannel;
  partnerId: string;
  partnerName: string;
  partnerNameAr: string;
  items: DshOrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  deliveryAddress?: {
    id: string;
    address: string;
    city: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  slotId?: string;
  slotStart?: string;
  slotEnd?: string;
  createdAt: string;
  updatedAt: string;
  estimatedDeliveryAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  cancelReason?: string;
}

export interface DshTracking {
  orderId: string;
  status: OrderStatus;
  currentLocation?: {
    lat: number;
    lng: number;
    address?: string;
  };
  captainId?: string;
  captainName?: string;
  captainPhone?: string;
  estimatedArrival?: string;
  lastUpdated: string;
}

export interface DshTimelineEvent {
  id: string;
  type: 'status_change' | 'note' | 'chat' | 'payment' | 'location_update';
  status?: OrderStatus;
  message: string;
  timestamp: string;
  actor?: {
    type: 'user' | 'partner' | 'captain' | 'system';
    name?: string;
  };
}

export interface DshSlot {
  id: string;
  startTime: string;
  endTime: string;
  available: boolean;
  capacity?: number;
  booked?: number;
}

export interface DshCancelReason {
  id: string;
  code: string;
  label: string;
  labelAr: string;
  requiresNote: boolean;
}

export interface DshChatMessage {
  id: string;
  orderId: string;
  senderType: 'user' | 'partner' | 'captain';
  senderId: string;
  senderName?: string;
  message: string;
  encrypted: boolean;
  timestamp: string;
  read: boolean;
}

export interface DshOrderNote {
  id: string;
  orderId: string;
  note: string;
  createdAt: string;
  createdBy: string;
}

export interface DshFeedback {
  orderId: string;
  partnerRating?: number; // 1-5
  captainRating?: number; // 1-5
  comment?: string;
  submittedAt: string;
}

export interface CreateOrderRequest {
  partnerId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  deliveryAddressId?: string;
  channel: DeliveryChannel;
  paymentMethod: PaymentMethod;
  slotId?: string;
  notes?: string;
}

export interface CreateQuoteRequest {
  partnerId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  deliveryAddressId?: string;
  channel: DeliveryChannel;
  slotId?: string;
}

export interface CancelOrderRequest {
  reasonId: string;
  note?: string;
}

export interface SendChatMessageRequest {
  message: string;
}

export interface CreateOrderNoteRequest {
  note: string;
}

export interface SubmitFeedbackRequest {
  partnerRating?: number;
  captainRating?: number;
  comment?: string;
}

export interface UpdateOrderRequest {
  slotId?: string;
  items?: Array<{
    productId: string;
    quantity: number;
  }>;
  notes?: string;
}
