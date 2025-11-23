import { colors } from '../../../lib/tokens';

/**
 * KNZ (Marketplace) Types
 */

export type ListingStatus =
  | 'draft'
  | 'active'
  | 'sold'
  | 'archived'
  | 'reported';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'paid'
  | 'shipped'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export interface KnzCategory {
  id: string;
  code: string;
  name: string;
  nameAr: string;
  description?: string;
  descriptionAr?: string;
  iconUrl?: string;
  imageUrl?: string;
  parentId?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface KnzListing {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  price: number;
  currency: string;
  categoryId: string;
  categoryName?: string;
  categoryNameAr?: string;
  sellerId: string;
  sellerName: string;
  sellerNameAr: string;
  sellerRating?: number;
  images: string[];
  status: ListingStatus;
  condition: 'new' | 'used' | 'refurbished';
  location?: {
    city: string;
    region: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  isFavorite?: boolean;
  viewCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface KnzOrder {
  id: string;
  orderNumber: string;
  listingId: string;
  listingTitle: string;
  listingTitleAr: string;
  listingImage?: string;
  sellerId: string;
  sellerName: string;
  sellerNameAr: string;
  buyerId: string;
  buyerName: string;
  status: OrderStatus;
  price: number;
  currency: string;
  quantity: number;
  total: number;
  paymentMethod?: string;
  paymentStatus?: 'pending' | 'paid' | 'refunded';
  shippingAddress?: {
    address: string;
    city: string;
    phoneNumber?: string;
  };
  createdAt: string;
  updatedAt: string;
  deliveredAt?: string;
  cancelledAt?: string;
}

export interface KnzMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderType: 'buyer' | 'seller';
  message: string;
  encrypted: boolean;
  read: boolean;
  timestamp: string;
}

export interface KnzMessageThread {
  id: string;
  listingId?: string;
  listingTitle?: string;
  listingTitleAr?: string;
  listingImage?: string;
  orderId?: string;
  otherUserId: string;
  otherUserName: string;
  otherUserNameAr: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  createdAt: string;
}

export interface CreateListingRequest {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  price: number;
  categoryId: string;
  condition: 'new' | 'used' | 'refurbished';
  images: string[];
  location?: {
    city: string;
    region: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
}

export interface UpdateListingRequest {
  title?: string;
  titleAr?: string;
  description?: string;
  descriptionAr?: string;
  price?: number;
  categoryId?: string;
  condition?: 'new' | 'used' | 'refurbished';
  images?: string[];
  status?: ListingStatus;
}

export interface CreateOrderRequest {
  listingId: string;
  quantity: number;
  shippingAddress?: {
    address: string;
    city: string;
    phoneNumber?: string;
  };
  paymentMethod?: string;
}

export interface SendMessageRequest {
  message: string;
}

export interface ReportAbuseRequest {
  reason: string;
  description?: string;
}
