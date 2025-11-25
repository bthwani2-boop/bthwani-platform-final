/**
 * Products Dashboard Hooks
 * Hooks for Products Dashboard: catalog, categories, inventory, pricing
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiPatch } from '@/lib/api-client';

export interface ProductStats {
  total_products: number;
  active_categories: number;
  available_products: number;
  inventory_value: {
    amount: string;
    currency: string;
  };
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category?: string;
  status: 'active' | 'pending' | 'inactive';
  stock: number;
  price?: {
    amount: string;
    currency: string;
  };
  created_at: string;
  updated_at: string;
}

export interface ProductList {
  products: Product[];
  next_cursor?: string;
  prev_cursor?: string;
  total?: number;
}

export function useProductStats() {
  const [stats, setStats] = useState<ProductStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        // TODO: Replace with actual endpoint when available
        setStats({
          total_products: 12458,
          active_categories: 156,
          available_products: 11234,
          inventory_value: { amount: '2400000', currency: 'ILS' },
        });
      } catch (err) {
        console.error('Failed to fetch product stats:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setStats({
          total_products: 0,
          active_categories: 0,
          available_products: 0,
          inventory_value: { amount: '0', currency: 'ILS' },
        });
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return { stats, loading, error };
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProducts = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    category?: string;
    search?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.category) params.append('category', filters.category);
      if (filters?.search) params.append('search', filters.search);
      
      // TODO: Replace with actual endpoint when available
      setProducts([]);
      return { products: [] };
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      setProducts([]);
      return { products: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    error,
    fetchProducts,
  };
}

