/**
 * DSH Domain Types
 *
 * Domain-level types and interfaces for the DSH service.
 */

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  ASSIGNED = 'assigned',
  PICKED_UP = 'picked_up',
  IN_TRANSIT = 'in_transit',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
  name?: string;
}

export interface DeliveryAddress {
  street: string;
  city: string;
  district?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

