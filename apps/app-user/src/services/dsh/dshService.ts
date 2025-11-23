/**
 * DSH Service - Migrated to SDK
 * 
 * This service now uses @bthwani/api-clients instead of direct HTTP calls.
 * All methods are mapped to SDK client operations.
 */

import { dshClient, ServiceDisabledError, EndpointDisabledError } from '@bthwani/api-clients';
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
import { colors } from '../../../lib/tokens';


class DshService {
  // Orders
  async getOrders(page = 1, limit = 20, status?: string): Promise<PaginatedResponse<DshOrder>> {
    try {
      const response = await dshClient.dsh_orders_list({
      params: { page, limit, ...(status && { status }) },
    });
      return response.data as PaginatedResponse<DshOrder>;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async getOrderDetails(orderId: string): Promise<DshOrder> {
    try {
      const response = await dshClient.dsh_order_get({
        params: { order_id: orderId },
      });
      return response.data as DshOrder;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async createOrder(request: CreateOrderRequest): Promise<DshOrder> {
    try {
      const response = await dshClient.dsh_orders_create({
        data: request,
      });
      return response.data as DshOrder;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async updateOrder(
    orderId: string,
    request: UpdateOrderRequest,
  ): Promise<DshOrder> {
    try {
      const response = await dshClient.dsh_orders_update({
        params: { order_id: orderId },
        data: request,
      });
      return response.data as DshOrder;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async cancelOrder(
    orderId: string,
    reasonId: string,
    note?: string,
  ): Promise<void> {
    try {
      await dshClient.dsh_orders_cancel({
        params: { order_id: orderId },
        data: { reasonId, note },
    });
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async reorder(orderId: string): Promise<DshOrder> {
    try {
      const response = await dshClient.dls_order_reorder({
        params: { order_id: orderId },
      });
      return response.data as DshOrder;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // Quotes
  async createQuote(request: CreateQuoteRequest): Promise<DshQuote> {
    try {
      const response = await dshClient.dls_quotes_create({
        data: request,
      });
      return response.data as DshQuote;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // Tracking
  async getTracking(orderId: string): Promise<DshTracking> {
    try {
      const response = await dshClient.dsh_orders_track({
        params: { order_id: orderId },
      });
      return response.data as DshTracking;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async getETA(orderId: string): Promise<{ eta: string; minutes: number }> {
    // ETA is part of tracking response
    try {
      const tracking = await this.getTracking(orderId);
      return {
        eta: tracking.eta || '',
        minutes: tracking.etaMinutes || 0,
      };
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async pollOrderStatus(orderId: string): Promise<{ status: string; timeline?: any[] }> {
    // Note: poll_order_status may use getOrderDetails or separate endpoint
    try {
      const order = await this.getOrderDetails(orderId);
      return {
        status: order.status || '',
        timeline: order.timeline || [],
      };
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // Timeline
  async getTimeline(orderId: string): Promise<DshTimelineEvent[]> {
    // Timeline is part of tracking response
    try {
      const tracking = await this.getTracking(orderId);
      return tracking.timeline || [];
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // Slots
  async getSlots(): Promise<DshSlot[]> {
    try {
      const response = await dshClient.dls_slots_list({});
      return response.data as DshSlot[];
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // Cancel Reasons
  async getCancelReasons(): Promise<DshCancelReason[]> {
    try {
      const response = await dshClient.dls_cancel_reasons_list({});
      return response.data as DshCancelReason[];
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // Chat
  async getChatMessages(orderId: string): Promise<DshChatMessage[]> {
    try {
      const response = await dshClient.dls_chat_list({
        params: { order_id: orderId },
      });
      return response.data as DshChatMessage[];
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async sendChatMessage(
    orderId: string,
    message: string,
  ): Promise<DshChatMessage> {
    try {
      const response = await dshClient.dls_chat_send({
        params: { order_id: orderId },
        data: { message },
      });
      return response.data as DshChatMessage;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async markChatAsRead(orderId: string): Promise<void> {
    try {
      await dshClient.dls_chat_read_ack({
        params: { order_id: orderId },
      });
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // Notes
  async getNotes(orderId: string): Promise<DshOrderNote[]> {
    try {
      const response = await dshClient.dls_order_notes_list({
        params: { order_id: orderId },
      });
      return response.data as DshOrderNote[];
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async createNote(orderId: string, note: string): Promise<DshOrderNote> {
    try {
      const response = await dshClient.dls_order_notes_create({
        params: { order_id: orderId },
        data: { note },
      });
      return response.data as DshOrderNote;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // Receipt
  async getReceipt(orderId: string): Promise<any> {
    // Receipt is part of order details
    try {
      const order = await this.getOrderDetails(orderId);
      return order.receipt || {};
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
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
    try {
      await dshClient.dls_feedback_create({
        params: { order_id: orderId },
        data: request,
      });
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // PoD & Pickup
  async verifyPoD(orderId: string, code?: string): Promise<void> {
    try {
      await dshClient.dls_order_pod_verify({
        params: { order_id: orderId },
        data: { code },
      });
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async getPoD(orderId: string): Promise<any> {
    // Note: PoD view may be part of order details or separate endpoint
    // Using order details for now - may need separate endpoint
    try {
      const order = await this.getOrderDetails(orderId);
      return order.pod || {};
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async confirmPoDCode(orderId: string, code: string): Promise<void> {
    // Note: confirm_pod_code may use verifyPoD with code
    try {
      await this.verifyPoD(orderId, code);
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async closePickup(orderId: string, code: string): Promise<void> {
    try {
      await dshClient.dls_order_pickup_close({
        params: { order_id: orderId },
        data: { code },
      });
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // G1: Discovery & Entry
  async loadHomeFeed(zoneId?: string, cityCode?: string, limit = 20): Promise<any> {
    try {
      const response = await dshClient.dsh_home_load({
        params: { zone_id: zoneId, city_code: cityCode, limit },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async changeZone(zoneId: string, cityCode?: string): Promise<any> {
    try {
      const response = await dshClient.dsh_zone_change({
        data: { zone_id: zoneId, city_code: cityCode },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async getHomeBanners(zoneId?: string, cityCode?: string): Promise<any> {
    try {
      const response = await dshClient.dsh_home_banners_list({
        params: { zone_id: zoneId, city_code: cityCode },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // G2: Browsing & Catalog
  async listCategories(region?: string, city?: string, tags?: string, limit = 100, offset = 0, includeThwani?: boolean): Promise<any> {
    try {
      const response = await dshClient.dsh_categories_list({
        params: { region, city, tags, limit, offset, include_thwani: includeThwani },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async listStores(categoryId?: string, zoneId?: string, ratingMin?: number, limit = 20, offset = 0): Promise<any> {
    try {
      const response = await dshClient.dsh_stores_list({
        params: { categoryId, zoneId, rating_min: ratingMin, limit, offset },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async getStore(storeId: string): Promise<any> {
    try {
      const response = await dshClient.dls_store_get({
        params: { store_id: storeId },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async listStoreItems(storeId: string, category?: string, limit = 20, offset = 0): Promise<any> {
    try {
      const response = await dshClient.dsh_store_items_list({
        params: { store_id: storeId, category, limit, offset },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async searchItems(query: string, scope: 'stores' | 'items' | 'all' = 'all', zoneId?: string, limit = 20, offset = 0): Promise<any> {
    try {
      const response = await dshClient.dsh_search_items({
        params: { q: query, scope, zone_id: zoneId, limit, offset },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // G3: Cart & Pricing
  async initCart(zoneId?: string, storeId?: string): Promise<any> {
    try {
      const response = await dshClient.dsh_cart_init({
        data: { zone_id: zoneId, store_id: storeId },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async addItemToCart(cartId: string, itemId: string, quantity: number, options?: any[]): Promise<any> {
    try {
      const response = await dshClient.dsh_cart_item_add({
        params: { cart_id: cartId },
        data: { item_id: itemId, quantity, options },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async updateCartItem(cartId: string, itemId: string, quantity?: number, options?: any[]): Promise<any> {
    try {
      const response = await dshClient.dsh_cart_item_update({
        params: { cart_id: cartId, item_id: itemId },
        data: { quantity, options },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async priceCart(cartId: string): Promise<any> {
    try {
      const response = await dshClient.dsh_cart_price({
        params: { cart_id: cartId },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async applyCoupon(cartId: string, couponCode: string): Promise<any> {
    try {
      const response = await dshClient.dsh_cart_coupon_apply({
        params: { cart_id: cartId },
        data: { coupon_code: couponCode },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // G4: Checkout
  async selectPaymentMethod(paymentMethod: 'cod' | 'wallet' | 'card', cartId?: string): Promise<any> {
    try {
      const response = await dshClient.dsh_checkout_payment_method_select({
        data: { payment_method: paymentMethod, cart_id: cartId },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // G6: Chat & Notifications
  async openOrderChat(orderId: string): Promise<any> {
    try {
      const response = await dshClient.dsh_order_chat_open({
        params: { order_id: orderId },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  // G7: Post-Order & History
  async openDispute(orderId: string, reason: string, description?: string): Promise<any> {
    try {
      const response = await dshClient.dsh_order_dispute_open({
        params: { order_id: orderId },
        data: { reason, description },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }

  async createThwaniRequest(taskType: 'delivery' | 'pickup' | 'errand' | 'other', location: { lat: number; lon: number; address?: string }, description?: string): Promise<any> {
    try {
      const response = await dshClient.dsh_thwani_request_create({
        data: { task_type: taskType, location, description },
      });
      return response.data;
    } catch (error) {
      if (error instanceof ServiceDisabledError || error instanceof EndpointDisabledError) {
        throw new Error('DSH service is currently unavailable. Please try again later.');
      }
      throw error;
    }
  }
}

// Export service instance
export const dshService = new DshService();
