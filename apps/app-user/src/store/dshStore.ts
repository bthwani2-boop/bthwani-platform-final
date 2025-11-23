import { create } from 'zustand';
import {
  DshOrder,
  DshQuote,
  DshTracking,
  DshTimelineEvent,
  DshSlot,
  DshCancelReason,
  DshChatMessage,
  DshOrderNote,
  OrderStatus,
} from '../types/dsh';
import { PaginatedResponse } from '../types';
import { dshService } from '../services/dsh/dshService';
import { colors } from '../../../lib/tokens';


interface DshState {
  // Orders
  orders: DshOrder[];
  selectedOrder: DshOrder | null;
  ordersLoading: boolean;
  ordersError: string | null;

  // Quote
  currentQuote: DshQuote | null;
  quoteLoading: boolean;
  quoteError: string | null;

  // Tracking
  tracking: DshTracking | null;
  trackingLoading: boolean;

  // Timeline
  timeline: DshTimelineEvent[];
  timelineLoading: boolean;

  // Slots
  slots: DshSlot[];
  slotsLoading: boolean;

  // Cancel Reasons
  cancelReasons: DshCancelReason[];
  cancelReasonsLoading: boolean;

  // Chat
  chatMessages: DshChatMessage[];
  chatLoading: boolean;

  // Notes
  notes: DshOrderNote[];
  notesLoading: boolean;

  // Actions
  fetchOrders: (page?: number, limit?: number) => Promise<void>;
  fetchOrderDetails: (orderId: string) => Promise<void>;
  createOrder: (request: any) => Promise<DshOrder>;
  updateOrder: (orderId: string, request: any) => Promise<DshOrder>;
  cancelOrder: (
    orderId: string,
    reasonId: string,
    note?: string,
  ) => Promise<void>;
  reorder: (orderId: string) => Promise<DshOrder>;

  // Quote
  createQuote: (request: any) => Promise<DshQuote>;
  clearQuote: () => void;

  // Tracking
  fetchTracking: (orderId: string) => Promise<void>;
  clearTracking: () => void;

  // Timeline
  fetchTimeline: (orderId: string) => Promise<void>;

  // Slots
  fetchSlots: () => Promise<void>;

  // Cancel Reasons
  fetchCancelReasons: () => Promise<void>;

  // Chat
  fetchChatMessages: (orderId: string) => Promise<void>;
  sendChatMessage: (orderId: string, message: string) => Promise<void>;
  markChatAsRead: (orderId: string) => Promise<void>;

  // Notes
  fetchNotes: (orderId: string) => Promise<void>;
  createNote: (orderId: string, note: string) => Promise<void>;

  // Feedback
  submitFeedback: (
    orderId: string,
    request: {
      partnerRating?: number;
      captainRating?: number;
      comment?: string;
    },
  ) => Promise<void>;

  // PoD & Pickup
  verifyPoD: (orderId: string, code?: string) => Promise<void>;
  closePickup: (orderId: string, code: string) => Promise<void>;

  // Utils
  setSelectedOrder: (order: DshOrder | null) => void;
  clearError: () => void;
}

export const useDshStore = create<DshState>((set, get) => ({
  // Initial state
  orders: [],
  selectedOrder: null,
  ordersLoading: false,
  ordersError: null,

  currentQuote: null,
  quoteLoading: false,
  quoteError: null,

  tracking: null,
  trackingLoading: false,

  timeline: [],
  timelineLoading: false,

  slots: [],
  slotsLoading: false,

  cancelReasons: [],
  cancelReasonsLoading: false,

  chatMessages: [],
  chatLoading: false,

  notes: [],
  notesLoading: false,

  // Orders
  fetchOrders: async (page = 1, limit = 20) => {
    set({ ordersLoading: true, ordersError: null });
    try {
      const response = await dshService.getOrders(page, limit);
      set({
        orders: response.data,
        ordersLoading: false,
      });
    } catch (error: any) {
      set({
        ordersLoading: false,
        ordersError: error.message || 'فشل تحميل الطلبات',
      });
    }
  },

  fetchOrderDetails: async (orderId: string) => {
    set({ ordersLoading: true, ordersError: null });
    try {
      const order = await dshService.getOrderDetails(orderId);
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

  createOrder: async (request: any) => {
    set({ ordersLoading: true, ordersError: null });
    try {
      const order = await dshService.createOrder(request);
      set({
        ordersLoading: false,
      });
      return order;
    } catch (error: any) {
      set({
        ordersLoading: false,
        ordersError: error.message || 'فشل إنشاء الطلب',
      });
      throw error;
    }
  },

  updateOrder: async (orderId: string, request: any) => {
    set({ ordersLoading: true, ordersError: null });
    try {
      const order = await dshService.updateOrder(orderId, request);
      set({
        selectedOrder: order,
        ordersLoading: false,
      });
      return order;
    } catch (error: any) {
      set({
        ordersLoading: false,
        ordersError: error.message || 'فشل تحديث الطلب',
      });
      throw error;
    }
  },

  cancelOrder: async (orderId: string, reasonId: string, note?: string) => {
    set({ ordersLoading: true, ordersError: null });
    try {
      await dshService.cancelOrder(orderId, reasonId, note);
      // Refresh order details
      await get().fetchOrderDetails(orderId);
      set({ ordersLoading: false });
    } catch (error: any) {
      set({
        ordersLoading: false,
        ordersError: error.message || 'فشل إلغاء الطلب',
      });
      throw error;
    }
  },

  reorder: async (orderId: string) => {
    set({ ordersLoading: true, ordersError: null });
    try {
      const order = await dshService.reorder(orderId);
      set({ ordersLoading: false });
      return order;
    } catch (error: any) {
      set({
        ordersLoading: false,
        ordersError: error.message || 'فشل إعادة الطلب',
      });
      throw error;
    }
  },

  // Quote
  createQuote: async (request: any) => {
    set({ quoteLoading: true, quoteError: null });
    try {
      const quote = await dshService.createQuote(request);
      set({
        currentQuote: quote,
        quoteLoading: false,
      });
      return quote;
    } catch (error: any) {
      set({
        quoteLoading: false,
        quoteError: error.message || 'فشل حساب التسعير',
      });
      throw error;
    }
  },

  clearQuote: () => {
    set({ currentQuote: null, quoteError: null });
  },

  // Tracking
  fetchTracking: async (orderId: string) => {
    set({ trackingLoading: true });
    try {
      const tracking = await dshService.getTracking(orderId);
      set({
        tracking,
        trackingLoading: false,
      });
    } catch (error: any) {
      set({ trackingLoading: false });
      console.error('Tracking error:', error);
    }
  },

  clearTracking: () => {
    set({ tracking: null });
  },

  // Timeline
  fetchTimeline: async (orderId: string) => {
    set({ timelineLoading: true });
    try {
      const timeline = await dshService.getTimeline(orderId);
      set({
        timeline,
        timelineLoading: false,
      });
    } catch (error: any) {
      set({ timelineLoading: false });
      console.error('Timeline error:', error);
    }
  },

  // Slots
  fetchSlots: async () => {
    set({ slotsLoading: true });
    try {
      const slots = await dshService.getSlots();
      set({
        slots,
        slotsLoading: false,
      });
    } catch (error: any) {
      set({ slotsLoading: false });
      console.error('Slots error:', error);
    }
  },

  // Cancel Reasons
  fetchCancelReasons: async () => {
    set({ cancelReasonsLoading: true });
    try {
      const reasons = await dshService.getCancelReasons();
      set({
        cancelReasons: reasons,
        cancelReasonsLoading: false,
      });
    } catch (error: any) {
      set({ cancelReasonsLoading: false });
      console.error('Cancel reasons error:', error);
    }
  },

  // Chat
  fetchChatMessages: async (orderId: string) => {
    set({ chatLoading: true });
    try {
      const messages = await dshService.getChatMessages(orderId);
      set({
        chatMessages: messages,
        chatLoading: false,
      });
    } catch (error: any) {
      set({ chatLoading: false });
      console.error('Chat messages error:', error);
    }
  },

  sendChatMessage: async (orderId: string, message: string) => {
    try {
      await dshService.sendChatMessage(orderId, message);
      // Refresh messages
      await get().fetchChatMessages(orderId);
    } catch (error: any) {
      console.error('Send chat message error:', error);
      throw error;
    }
  },

  markChatAsRead: async (orderId: string) => {
    try {
      await dshService.markChatAsRead(orderId);
    } catch (error: any) {
      console.error('Mark chat as read error:', error);
    }
  },

  // Notes
  fetchNotes: async (orderId: string) => {
    set({ notesLoading: true });
    try {
      const notes = await dshService.getNotes(orderId);
      set({
        notes,
        notesLoading: false,
      });
    } catch (error: any) {
      set({ notesLoading: false });
      console.error('Notes error:', error);
    }
  },

  createNote: async (orderId: string, note: string) => {
    try {
      await dshService.createNote(orderId, note);
      // Refresh notes
      await get().fetchNotes(orderId);
    } catch (error: any) {
      console.error('Create note error:', error);
      throw error;
    }
  },

  // Feedback
  submitFeedback: async (
    orderId: string,
    request: {
      partnerRating?: number;
      captainRating?: number;
      comment?: string;
    },
  ) => {
    try {
      await dshService.submitFeedback(orderId, request);
    } catch (error: any) {
      console.error('Submit feedback error:', error);
      throw error;
    }
  },

  // PoD & Pickup
  verifyPoD: async (orderId: string, code?: string) => {
    try {
      await dshService.verifyPoD(orderId, code);
    } catch (error: any) {
      console.error('Verify PoD error:', error);
      throw error;
    }
  },

  closePickup: async (orderId: string, code: string) => {
    try {
      await dshService.closePickup(orderId, code);
    } catch (error: any) {
      console.error('Close pickup error:', error);
      throw error;
    }
  },

  // Utils
  setSelectedOrder: (order: DshOrder | null) => {
    set({ selectedOrder: order });
  },

  clearError: () => {
    set({ ordersError: null, quoteError: null });
  },
}));
