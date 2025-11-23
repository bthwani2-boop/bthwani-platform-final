import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../../constants/api';
import {
  KnzListing,
  KnzOrder,
  KnzCategory,
  KnzMessage,
  KnzMessageThread,
  CreateListingRequest,
  UpdateListingRequest,
  CreateOrderRequest,
  SendMessageRequest,
  ReportAbuseRequest,
} from '../../types/knz';
import { PaginatedResponse } from '../../types';
import { colors } from '../../../lib/tokens';


class KnzService {
  // Listings
  async getListings(params?: {
    categoryId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<KnzListing> | KnzListing[]> {
    return apiClient.get(API_ENDPOINTS.KNZ.LISTINGS, { params });
  }

  async getFeaturedListings(): Promise<KnzListing[]> {
    return apiClient.get(API_ENDPOINTS.KNZ.LISTINGS, {
      params: { featured: true },
    });
  }

  async getListingDetails(listingId: string): Promise<KnzListing> {
    return apiClient.get(API_ENDPOINTS.KNZ.LISTING_DETAILS(listingId));
  }

  async searchListings(query: string): Promise<KnzListing[]> {
    return apiClient.get(API_ENDPOINTS.KNZ.LISTING_SEARCH, {
      params: { q: query },
    });
  }

  async createListing(request: CreateListingRequest): Promise<KnzListing> {
    return apiClient.post(API_ENDPOINTS.KNZ.LISTING_CREATE, request);
  }

  async updateListing(
    listingId: string,
    request: UpdateListingRequest,
  ): Promise<KnzListing> {
    return apiClient.put(API_ENDPOINTS.KNZ.LISTING_UPDATE(listingId), request);
  }

  async deleteListing(listingId: string): Promise<void> {
    return apiClient.delete(API_ENDPOINTS.KNZ.LISTING_UPDATE(listingId));
  }

  async getMyListings(): Promise<KnzListing[]> {
    return apiClient.get(API_ENDPOINTS.KNZ.MY_LISTINGS);
  }

  async reportAbuse(
    listingId: string,
    request: ReportAbuseRequest,
  ): Promise<void> {
    return apiClient.post(API_ENDPOINTS.KNZ.LISTING_REPORT(listingId), request);
  }

  // Categories
  async getCategories(): Promise<KnzCategory[]> {
    return apiClient.get(API_ENDPOINTS.KNZ.CATEGORIES);
  }

  // Orders
  async getOrders(page = 1, limit = 20): Promise<PaginatedResponse<KnzOrder>> {
    return apiClient.get(API_ENDPOINTS.KNZ.ORDERS, {
      params: { page, limit },
    });
  }

  async getSellerOrders(
    page = 1,
    limit = 20,
  ): Promise<PaginatedResponse<KnzOrder>> {
    return apiClient.get(API_ENDPOINTS.KNZ.SELLER_ORDERS, {
      params: { page, limit },
    });
  }

  async getOrderDetails(orderId: string): Promise<KnzOrder> {
    // TODO: Add order details endpoint when available
    return apiClient.get(`${API_ENDPOINTS.KNZ.ORDERS}/${orderId}`);
  }

  async createOrder(request: CreateOrderRequest): Promise<KnzOrder> {
    return apiClient.post(API_ENDPOINTS.KNZ.ORDERS, request);
  }

  // Messages
  async getMessageThreads(): Promise<KnzMessageThread[]> {
    return apiClient.get(API_ENDPOINTS.KNZ.MESSAGES);
  }

  async getSellerMessageThreads(): Promise<KnzMessageThread[]> {
    return apiClient.get(API_ENDPOINTS.KNZ.SELLER_MESSAGES);
  }

  async getThreadDetails(threadId: string): Promise<KnzMessageThread> {
    return apiClient.get(API_ENDPOINTS.KNZ.CHAT_THREAD(threadId));
  }

  async getThreadMessages(threadId: string): Promise<KnzMessage[]> {
    return apiClient.get(API_ENDPOINTS.KNZ.CHAT_THREAD(threadId));
  }

  async sendMessage(
    threadId: string,
    request: SendMessageRequest,
  ): Promise<KnzMessage> {
    return apiClient.post(API_ENDPOINTS.KNZ.CHAT_THREAD(threadId), request);
  }

  async markThreadAsRead(threadId: string): Promise<void> {
    // TODO: Add mark as read endpoint when available
    // return apiClient.post(`${API_ENDPOINTS.KNZ.CHAT_THREAD(threadId)}/read`);
  }

  // Favorites
  async getFavorites(): Promise<KnzListing[]> {
    return apiClient.get(API_ENDPOINTS.KNZ.FAVORITES);
  }

  async addToFavorites(listingId: string): Promise<void> {
    return apiClient.post(API_ENDPOINTS.KNZ.FAVORITES, { listingId });
  }

  async removeFromFavorites(listingId: string): Promise<void> {
    return apiClient.delete(`${API_ENDPOINTS.KNZ.FAVORITES}/${listingId}`);
  }

  // Seller Performance
  async getSellerPerformance(): Promise<any> {
    // TODO: Add seller performance endpoint when available
    // return apiClient.get(API_ENDPOINTS.KNZ.SELLER_PERFORMANCE);
    return {};
  }
}

export const knzService = new KnzService();
