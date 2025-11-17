/**
 * DSH Service API
 */

import apiClient from '../lib/api/client';
import type { Order, PaginatedResponse } from '../types';

/**
 * Get orders list
 */
export async function getOrders(params?: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<PaginatedResponse<Order>> {
  const response = await apiClient.get('/dls/orders', { params });
  return response.data;
}

/**
 * Get order by ID
 */
export async function getOrder(orderId: string): Promise<Order> {
  const response = await apiClient.get(`/dls/orders/${orderId}`);
  return response.data;
}

/**
 * Create order
 */
export async function createOrder(data: {
  partnerId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  deliveryAddress: string;
  paymentMethod: 'wallet' | 'cod';
}): Promise<Order> {
  const response = await apiClient.post('/dls/orders', data);
  return response.data;
}

/**
 * Request quote
 */
export async function requestQuote(data: {
  partnerId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  deliveryAddress: string;
}): Promise<{
  total: number;
  deliveryFee: number;
  estimatedTime: number;
}> {
  const response = await apiClient.post('/dls/quotes', data);
  return response.data;
}

