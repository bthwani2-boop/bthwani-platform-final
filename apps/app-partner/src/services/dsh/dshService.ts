import {apiClient} from '../api/client';
import {API_ENDPOINTS} from '../../constants/api';
import {
  Order,
  Product,
  InventoryItem,
  Zone,
  Policy,
  Slot,
  OrderActionRequest,
  SendMessageRequest,
  OrderNote,
  ChatMessage,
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

  async prepareOrder(
    orderId: string,
    request?: OrderActionRequest,
  ): Promise<Order> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_PREPARE(orderId), request);
  }

  async markReady(
    orderId: string,
    request?: OrderActionRequest,
  ): Promise<Order> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_READY(orderId), request);
  }

  async dispatchOrder(
    orderId: string,
    request?: OrderActionRequest,
  ): Promise<Order> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_DISPATCH(orderId), request);
  }

  async cancelOrder(
    orderId: string,
    request: OrderActionRequest,
  ): Promise<void> {
    return apiClient.post(API_ENDPOINTS.DSH.ORDER_CANCEL(orderId), request);
  }

  async updateOrder(orderId: string, data: Partial<Order>): Promise<Order> {
    return apiClient.patch(API_ENDPOINTS.DSH.ORDER_UPDATE(orderId), data);
  }

  // Products
  async getProducts(page = 1, limit = 20): Promise<PaginatedResponse<Product>> {
    return apiClient.get(API_ENDPOINTS.DSH.PRODUCTS, {
      params: {page, limit},
    });
  }

  async getProductDetails(productId: string): Promise<Product> {
    return apiClient.get(API_ENDPOINTS.DSH.PRODUCTS + `/${productId}`);
  }

  async createProduct(data: Partial<Product>): Promise<Product> {
    return apiClient.post(API_ENDPOINTS.DSH.PRODUCT_CREATE, data);
  }

  async updateProduct(
    productId: string,
    data: Partial<Product>,
  ): Promise<Product> {
    return apiClient.patch(API_ENDPOINTS.DSH.PRODUCT_UPDATE(productId), data);
  }

  async deleteProduct(productId: string): Promise<void> {
    return apiClient.delete(API_ENDPOINTS.DSH.PRODUCT_DELETE(productId));
  }

  // Inventory
  async getInventory(): Promise<InventoryItem[]> {
    return apiClient.get(API_ENDPOINTS.DSH.INVENTORY);
  }

  async updateInventory(
    inventoryId: string,
    data: Partial<InventoryItem>,
  ): Promise<InventoryItem> {
    return apiClient.patch(API_ENDPOINTS.DSH.INVENTORY_UPDATE(inventoryId), data);
  }

  // Zones
  async getZones(): Promise<Zone[]> {
    return apiClient.get(API_ENDPOINTS.DSH.ZONES);
  }

  async updateZone(zoneId: string, data: Partial<Zone>): Promise<Zone> {
    return apiClient.patch(API_ENDPOINTS.DSH.ZONE_UPDATE(zoneId), data);
  }

  // Policies
  async getPolicies(): Promise<Policy> {
    return apiClient.get(API_ENDPOINTS.DSH.POLICIES);
  }

  async updatePolicy(data: Partial<Policy>): Promise<Policy> {
    return apiClient.patch(API_ENDPOINTS.DSH.POLICIES, data);
  }

  // Slots
  async getSlots(): Promise<Slot[]> {
    return apiClient.get(API_ENDPOINTS.DSH.SLOTS);
  }

  async updateSlot(slotId: string, data: Partial<Slot>): Promise<Slot> {
    return apiClient.patch(API_ENDPOINTS.DSH.SLOT_UPDATE(slotId), data);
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

  // Notes
  async getOrderNotes(orderId: string): Promise<OrderNote[]> {
    return apiClient.get(API_ENDPOINTS.DSH.ORDER_NOTES(orderId));
  }

  // Analytics
  async getAnalytics(period?: string): Promise<any> {
    return apiClient.get(API_ENDPOINTS.DSH.ANALYTICS, {
      params: {period},
    });
  }

  // Settlements
  async getSettlements(page = 1, limit = 20): Promise<PaginatedResponse<any>> {
    return apiClient.get(API_ENDPOINTS.DSH.SETTLEMENTS, {
      params: {page, limit},
    });
  }

  async getSettlementDetails(settlementId: string): Promise<any> {
    return apiClient.get(API_ENDPOINTS.DSH.SETTLEMENT_DETAILS(settlementId));
  }
}

export const dshService = new DshService();

