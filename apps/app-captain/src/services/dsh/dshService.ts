import {apiClient} from '../api/client';
import {API_ENDPOINTS} from '../../constants/api';
import {
  Order,
  OrderTracking,
  ChatMessage,
  OrderActionRequest,
  SendMessageRequest,
  PODVerificationRequest,
} from '../../types/dsh';
import {PaginatedResponse} from '../../types';

class DshService {
  // Orders
  async getOrders(
    status?: string,
    page = 1,
    limit = 20,
  ): Promise<PaginatedResponse<Order>> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDERS, {
      params: {status, page, limit},
    });
  }

  async getOrderDetails(orderId: string): Promise<Order> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_DETAILS(orderId));
  }

  async acceptOrder(
    orderId: string,
    request?: OrderActionRequest,
  ): Promise<Order> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_ACCEPT(orderId), request);
  }

  async rejectOrder(
    orderId: string,
    request: OrderActionRequest,
  ): Promise<void> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_REJECT(orderId), request);
  }

  async pickupOrder(
    orderId: string,
    request?: OrderActionRequest,
  ): Promise<Order> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_PICKUP(orderId), request);
  }

  async deliverOrder(
    orderId: string,
    request: PODVerificationRequest,
  ): Promise<Order> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_DELIVER(orderId), request);
  }

  async getTracking(orderId: string): Promise<OrderTracking> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_TRACKING(orderId));
  }

  async getETA(orderId: string): Promise<{eta: string; minutes: number}> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_ETA(orderId));
  }

  // Chat
  async getChatMessages(orderId: string): Promise<ChatMessage[]> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_CHAT(orderId));
  }

  async sendChatMessage(
    orderId: string,
    request: SendMessageRequest,
  ): Promise<ChatMessage> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_CHAT_SEND(orderId), request);
  }
}

export const dshService = new DshService();

