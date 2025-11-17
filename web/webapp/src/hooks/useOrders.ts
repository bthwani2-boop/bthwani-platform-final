/**
 * Orders Hook (React Query)
 */

import { useQuery } from '@tanstack/react-query';
import { getOrders, getOrder } from '../services/dshService';
import type { Order } from '../types';

export function useOrders(params?: {
  page?: number;
  limit?: number;
  status?: string;
}) {
  return useQuery({
    queryKey: ['orders', params],
    queryFn: () => getOrders(params),
    staleTime: 30000, // 30 seconds
  });
}

export function useOrder(orderId: string) {
  return useQuery({
    queryKey: ['order', orderId],
    queryFn: () => getOrder(orderId),
    enabled: !!orderId,
    staleTime: 30000,
  });
}

