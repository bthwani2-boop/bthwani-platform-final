import { colors } from '../../../lib/tokens';

/**
 * DSH (Delivery & Shopping) Types for Partner
 */

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customerId: string;
  customerName?: string;
  customerPhone?: string;
  items: OrderItem[];
  totalAmount: number;
  deliveryFee: number;
  discount?: number;
  netAmount: number;
  currency: string;
  deliveryAddress?: Address;
  deliveryMode: 'platform' | 'pickup' | 'partner';
  channel: 'platform' | 'pickup' | 'partner';
  createdAt: string;
  updatedAt: string;
  acceptedAt?: string;
  readyAt?: string;
  dispatchedAt?: string;
  completedAt?: string;
  notes?: OrderNote[];
  chatMessages?: ChatMessage[];
}

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'preparing'
  | 'ready'
  | 'dispatched'
  | 'in_transit'
  | 'delivered'
  | 'completed'
  | 'cancelled';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
}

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

export interface OrderNote {
  id: string;
  type: 'internal' | 'customer' | 'system';
  content: string;
  createdBy?: string;
  createdAt: string;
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

export interface Product {
  id: string;
  name: string;
  nameAr?: string;
  description?: string;
  descriptionAr?: string;
  categoryId: string;
  categoryName?: string;
  price: number;
  image?: string;
  images?: string[];
  available: boolean;
  inventory?: InventoryItem;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  productId: string;
  quantity: number;
  reserved: number;
  available: number;
  lowStockThreshold?: number;
  lastUpdated: string;
}

export interface Zone {
  id: string;
  name: string;
  nameAr?: string;
  polygon: Array<{ lat: number; lng: number }>;
  enabled: boolean;
  deliveryFee?: number;
  minOrderAmount?: number;
}

export interface Policy {
  id: string;
  deliveryModes: ('platform' | 'pickup' | 'partner')[];
  channels: ('platform' | 'pickup' | 'partner')[];
  minOrderAmount?: number;
  maxOrderAmount?: number;
  operatingHours?: OperatingHours;
  autoAccept?: boolean;
  autoAcceptThreshold?: number;
}

export interface OperatingHours {
  [key: string]: {
    open: string;
    close: string;
    enabled: boolean;
  };
}

export interface Slot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  reserved: number;
  available: number;
  enabled: boolean;
}

export interface OrderActionRequest {
  reason?: string;
  notes?: string;
}

export interface SendMessageRequest {
  content: string;
}
