import { create } from 'zustand';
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
} from '../types/knz';
import { PaginatedResponse } from '../types';
import { knzService } from '../services/knz/knzService';
import { colors } from '../../../lib/tokens';


interface KnzState {
  // Listings
  listings: KnzListing[];
  featuredListings: KnzListing[];
  selectedListing: KnzListing | null;
  listingsLoading: boolean;
  listingsError: string | null;

  // Categories
  categories: KnzCategory[];
  categoriesLoading: boolean;

  // Orders
  orders: KnzOrder[];
  sellerOrders: KnzOrder[];
  selectedOrder: KnzOrder | null;
  ordersLoading: boolean;
  ordersError: string | null;

  // Messages
  messageThreads: KnzMessageThread[];
  currentThread: KnzMessageThread | null;
  messages: KnzMessage[];
  messagesLoading: boolean;

  // Favorites
  favorites: KnzListing[];
  favoritesLoading: boolean;

  // My Listings (Seller)
  myListings: KnzListing[];
  myListingsLoading: boolean;

  // Actions - Listings
  fetchListings: (params?: {
    categoryId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => Promise<void>;
  fetchFeaturedListings: () => Promise<void>;
  searchListings: (query: string) => Promise<KnzListing[]>;
  fetchListingDetails: (listingId: string) => Promise<void>;
  createListing: (request: CreateListingRequest) => Promise<KnzListing>;
  updateListing: (
    listingId: string,
    request: UpdateListingRequest,
  ) => Promise<KnzListing>;
  deleteListing: (listingId: string) => Promise<void>;
  reportAbuse: (
    listingId: string,
    request: ReportAbuseRequest,
  ) => Promise<void>;

  // Categories
  fetchCategories: () => Promise<void>;

  // Orders
  fetchOrders: (page?: number, limit?: number) => Promise<void>;
  fetchSellerOrders: (page?: number, limit?: number) => Promise<void>;
  fetchOrderDetails: (orderId: string) => Promise<void>;
  createOrder: (request: CreateOrderRequest) => Promise<KnzOrder>;

  // Messages
  fetchMessageThreads: () => Promise<void>;
  fetchSellerMessageThreads: () => Promise<void>;
  fetchThreadMessages: (threadId: string) => Promise<void>;
  sendMessage: (threadId: string, request: SendMessageRequest) => Promise<void>;
  markThreadAsRead: (threadId: string) => Promise<void>;

  // Favorites
  fetchFavorites: () => Promise<void>;
  addToFavorites: (listingId: string) => Promise<void>;
  removeFromFavorites: (listingId: string) => Promise<void>;

  // My Listings
  fetchMyListings: () => Promise<void>;

  // Seller Performance
  getSellerPerformance: () => Promise<{
    totalListings: number;
    activeListings: number;
    totalOrders: number;
    completedOrders: number;
    rating?: number;
  }>;

  // Utils
  setSelectedListing: (listing: KnzListing | null) => void;
  setSelectedOrder: (order: KnzOrder | null) => void;
  clearError: () => void;
}

export const useKnzStore = create<KnzState>((set, get) => ({
  // Initial state
  listings: [],
  featuredListings: [],
  selectedListing: null,
  listingsLoading: false,
  listingsError: null,

  categories: [],
  categoriesLoading: false,

  orders: [],
  sellerOrders: [],
  selectedOrder: null,
  ordersLoading: false,
  ordersError: null,

  messageThreads: [],
  currentThread: null,
  messages: [],
  messagesLoading: false,

  favorites: [],
  favoritesLoading: false,

  myListings: [],
  myListingsLoading: false,

  // Listings
  fetchListings: async (params = {}) => {
    set({ listingsLoading: true, listingsError: null });
    try {
      const response = await knzService.getListings(params);
      set({
        listings: Array.isArray(response)
          ? response
          : (response as any).data || [],
        listingsLoading: false,
      });
    } catch (error: any) {
      set({
        listingsLoading: false,
        listingsError: error.message || 'فشل تحميل القوائم',
      });
    }
  },

  fetchFeaturedListings: async () => {
    try {
      const listings = await knzService.getFeaturedListings();
      set({ featuredListings: listings });
    } catch (error: any) {
      console.error('Featured listings error:', error);
    }
  },

  searchListings: async (query: string) => {
    try {
      const results = await knzService.searchListings(query);
      return results;
    } catch (error: any) {
      console.error('Search listings error:', error);
      throw error;
    }
  },

  fetchListingDetails: async (listingId: string) => {
    set({ listingsLoading: true, listingsError: null });
    try {
      const listing = await knzService.getListingDetails(listingId);
      set({
        selectedListing: listing,
        listingsLoading: false,
      });
    } catch (error: any) {
      set({
        listingsLoading: false,
        listingsError: error.message || 'فشل تحميل تفاصيل القائمة',
      });
    }
  },

  createListing: async (request: CreateListingRequest) => {
    set({ listingsLoading: true, listingsError: null });
    try {
      const listing = await knzService.createListing(request);
      set({ listingsLoading: false });
      return listing;
    } catch (error: any) {
      set({
        listingsLoading: false,
        listingsError: error.message || 'فشل إنشاء القائمة',
      });
      throw error;
    }
  },

  updateListing: async (listingId: string, request: UpdateListingRequest) => {
    set({ listingsLoading: true, listingsError: null });
    try {
      const listing = await knzService.updateListing(listingId, request);
      set({
        selectedListing: listing,
        listingsLoading: false,
      });
      return listing;
    } catch (error: any) {
      set({
        listingsLoading: false,
        listingsError: error.message || 'فشل تحديث القائمة',
      });
      throw error;
    }
  },

  deleteListing: async (listingId: string) => {
    set({ listingsLoading: true, listingsError: null });
    try {
      await knzService.deleteListing(listingId);
      set({ listingsLoading: false });
    } catch (error: any) {
      set({
        listingsLoading: false,
        listingsError: error.message || 'فشل حذف القائمة',
      });
      throw error;
    }
  },

  reportAbuse: async (listingId: string, request: ReportAbuseRequest) => {
    try {
      await knzService.reportAbuse(listingId, request);
    } catch (error: any) {
      console.error('Report abuse error:', error);
      throw error;
    }
  },

  // Categories
  fetchCategories: async () => {
    set({ categoriesLoading: true });
    try {
      const categories = await knzService.getCategories();
      set({
        categories,
        categoriesLoading: false,
      });
    } catch (error: any) {
      set({ categoriesLoading: false });
      console.error('Categories error:', error);
    }
  },

  // Orders
  fetchOrders: async (page = 1, limit = 20) => {
    set({ ordersLoading: true, ordersError: null });
    try {
      const response = await knzService.getOrders(page, limit);
      set({
        orders: response.data || response,
        ordersLoading: false,
      });
    } catch (error: any) {
      set({
        ordersLoading: false,
        ordersError: error.message || 'فشل تحميل الطلبات',
      });
    }
  },

  fetchSellerOrders: async (page = 1, limit = 20) => {
    set({ ordersLoading: true, ordersError: null });
    try {
      const response = await knzService.getSellerOrders(page, limit);
      set({
        sellerOrders: response.data || response,
        ordersLoading: false,
      });
    } catch (error: any) {
      set({
        ordersLoading: false,
        ordersError: error.message || 'فشل تحميل طلبات البيع',
      });
    }
  },

  fetchOrderDetails: async (orderId: string) => {
    set({ ordersLoading: true, ordersError: null });
    try {
      const order = await knzService.getOrderDetails(orderId);
      set({
        selectedOrder: order,
        ordersLoading: false,
      });
    } catch (error: any) {
      set({
        ordersLoading: false,
        ordersError: error.message || 'فشل تحميل تفاصيل الطلب',
      });
    }
  },

  createOrder: async (request: CreateOrderRequest) => {
    set({ ordersLoading: true, ordersError: null });
    try {
      const order = await knzService.createOrder(request);
      set({ ordersLoading: false });
      return order;
    } catch (error: any) {
      set({
        ordersLoading: false,
        ordersError: error.message || 'فشل إنشاء الطلب',
      });
      throw error;
    }
  },

  // Messages
  fetchMessageThreads: async () => {
    set({ messagesLoading: true });
    try {
      const threads = await knzService.getMessageThreads();
      set({
        messageThreads: threads,
        messagesLoading: false,
      });
    } catch (error: any) {
      set({ messagesLoading: false });
      console.error('Message threads error:', error);
    }
  },

  fetchSellerMessageThreads: async () => {
    set({ messagesLoading: true });
    try {
      const threads = await knzService.getSellerMessageThreads();
      set({
        messageThreads: threads,
        messagesLoading: false,
      });
    } catch (error: any) {
      set({ messagesLoading: false });
      console.error('Seller message threads error:', error);
    }
  },

  fetchThreadMessages: async (threadId: string) => {
    set({ messagesLoading: true });
    try {
      const messages = await knzService.getThreadMessages(threadId);
      const thread = await knzService.getThreadDetails(threadId);
      set({
        messages,
        currentThread: thread,
        messagesLoading: false,
      });
    } catch (error: any) {
      set({ messagesLoading: false });
      console.error('Thread messages error:', error);
    }
  },

  sendMessage: async (threadId: string, request: SendMessageRequest) => {
    try {
      await knzService.sendMessage(threadId, request);
      // Refresh messages
      await get().fetchThreadMessages(threadId);
    } catch (error: any) {
      console.error('Send message error:', error);
      throw error;
    }
  },

  markThreadAsRead: async (threadId: string) => {
    try {
      await knzService.markThreadAsRead(threadId);
    } catch (error: any) {
      console.error('Mark thread as read error:', error);
    }
  },

  // Favorites
  fetchFavorites: async () => {
    set({ favoritesLoading: true });
    try {
      const favorites = await knzService.getFavorites();
      set({
        favorites,
        favoritesLoading: false,
      });
    } catch (error: any) {
      set({ favoritesLoading: false });
      console.error('Favorites error:', error);
    }
  },

  addToFavorites: async (listingId: string) => {
    try {
      await knzService.addToFavorites(listingId);
      // Refresh favorites
      await get().fetchFavorites();
    } catch (error: any) {
      console.error('Add to favorites error:', error);
      throw error;
    }
  },

  removeFromFavorites: async (listingId: string) => {
    try {
      await knzService.removeFromFavorites(listingId);
      // Refresh favorites
      await get().fetchFavorites();
    } catch (error: any) {
      console.error('Remove from favorites error:', error);
      throw error;
    }
  },

  // My Listings
  fetchMyListings: async () => {
    set({ myListingsLoading: true });
    try {
      const listings = await knzService.getMyListings();
      set({
        myListings: listings,
        myListingsLoading: false,
      });
    } catch (error: any) {
      set({ myListingsLoading: false });
      console.error('My listings error:', error);
    }
  },

  // Seller Performance
  getSellerPerformance: async () => {
    try {
      // TODO: Add seller performance endpoint when available
      // return await knzService.getSellerPerformance();
      return {
        totalListings: get().myListings.length,
        activeListings: get().myListings.filter(l => l.status === 'active')
          .length,
        totalOrders: get().sellerOrders.length,
        completedOrders: get().sellerOrders.filter(
          o => o.status === 'completed',
        ).length,
        rating: undefined,
      };
    } catch (error: any) {
      console.error('Seller performance error:', error);
      return {
        totalListings: 0,
        activeListings: 0,
        totalOrders: 0,
        completedOrders: 0,
        rating: undefined,
      };
    }
  },

  // Utils
  setSelectedListing: (listing: KnzListing | null) => {
    set({ selectedListing: listing });
  },

  setSelectedOrder: (order: KnzOrder | null) => {
    set({ selectedOrder: order });
  },

  clearError: () => {
    set({ listingsError: null, ordersError: null });
  },
}));
