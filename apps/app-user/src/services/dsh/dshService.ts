import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../../constants/api';
import {
  DshOrder,
  DshQuote,
  DshTracking,
  DshTimelineEvent,
  DshSlot,
  DshCancelReason,
  DshChatMessage,
  DshOrderNote,
  CreateOrderRequest,
  CreateQuoteRequest,
  CancelOrderRequest,
  SendChatMessageRequest,
  CreateOrderNoteRequest,
  UpdateOrderRequest,
} from '../../types/dsh';
import { PaginatedResponse } from '../../types';

class DshService {
  // Orders
  async getOrders(page = 1, limit = 20): Promise<PaginatedResponse<DshOrder>> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDERS, {
      params: { page, limit },
    });
  }

  async getOrderDetails(orderId: string): Promise<DshOrder> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_DETAILS(orderId));
  }

  async createOrder(request: CreateOrderRequest): Promise<DshOrder> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDERS, request);
  }

  async updateOrder(
    orderId: string,
    request: UpdateOrderRequest,
  ): Promise<DshOrder> {
    return apiClient.patch(API_ENDPOINTS.DSH.ORDER_UPDATE(orderId), request);
  }

  async cancelOrder(
    orderId: string,
    reasonId: string,
    note?: string,
  ): Promise<void> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_CANCEL(orderId), {
      reasonId,
      note,
    });
  }

  async reorder(orderId: string): Promise<DshOrder> {
    return apiClient.post(API_ENDPOINTS.DSH.REORDER(orderId));
  }

  // Quotes
  async createQuote(request: CreateQuoteRequest): Promise<DshQuote> {
    return apiClient.post(API_ENDPOINTS.DSH.QUOTES, request);
  }

  // Tracking
  async getTracking(orderId: string): Promise<DshTracking> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_TRACKING(orderId));
  }

  async getETA(orderId: string): Promise<{ eta: string; minutes: number }> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_ETA(orderId));
  }

  // Timeline
  async getTimeline(orderId: string): Promise<DshTimelineEvent[]> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_TIMELINE(orderId));
  }

  // Slots
  async getSlots(): Promise<DshSlot[]> {
    return apiClient.get(API_ENDPOINTS.DSH.SLOTS);
  }

  // Cancel Reasons
  async getCancelReasons(): Promise<DshCancelReason[]> {
    return apiClient.get(API_ENDPOINTS.DSH.CANCEL_REASONS);
  }

  // Chat
  async getChatMessages(orderId: string): Promise<DshChatMessage[]> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_CHAT(orderId));
  }

  async sendChatMessage(
    orderId: string,
    message: string,
  ): Promise<DshChatMessage> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_CHAT_SEND(orderId), {
      message,
    });
  }

  async markChatAsRead(orderId: string): Promise<void> {
    return apiClient.post(API_ENDPOINTS.DSH.CHAT_READ_ACK(orderId));
  }

  // Notes
  async getNotes(orderId: string): Promise<DshOrderNote[]> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_NOTES(orderId));
  }

  async createNote(orderId: string, note: string): Promise<DshOrderNote> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_NOTES(orderId), { note });
  }

  // Receipt
  async getReceipt(orderId: string): Promise<any> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_RECEIPT(orderId));
  }

  // Feedback
  async submitFeedback(
    orderId: string,
    request: {
      partnerRating?: number;
      captainRating?: number;
      comment?: string;
    },
  ): Promise<void> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_FEEDBACK(orderId), request);
  }

  // PoD & Pickup
  async verifyPoD(orderId: string, code?: string): Promise<void> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_POD(orderId), { code });
  }

  async closePickup(orderId: string, code: string): Promise<void> {
    return apiClient.post(API_ENDPOINTS.DSH.PICKUP_CLOSE(orderId), { code });
  }
}

// Export service instance
export const dshService = new DshService();
