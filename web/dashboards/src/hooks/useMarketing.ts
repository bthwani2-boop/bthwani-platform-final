/**
 * Marketing Dashboard Hooks
 * Hooks for marketing campaigns, offers, channels, attribution, and metrics
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, apiPatch, apiDelete } from '@/lib/api-client';

export interface MarketingStats {
  activeCampaigns: number;
  totalReach: number;
  conversionRate: number;
  activeOffers: number;
  totalBudget?: {
    amount: string;
    currency: string;
  };
  spentBudget?: {
    amount: string;
    currency: string;
  };
  roi?: number;
}

export interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'scheduled' | 'paused' | 'completed';
  reach?: number;
  budget?: {
    amount: string;
    currency: string;
  };
  start_date?: string;
  end_date?: string;
  created_at?: string;
}

export interface CampaignList {
  campaigns: Campaign[];
  next_cursor?: string;
  prev_cursor?: string;
}

export interface Offer {
  id: string;
  code: string;
  name: string;
  type: 'percentage' | 'fixed' | 'free_shipping';
  discount: number;
  status: 'active' | 'scheduled' | 'expired' | 'draft';
  service: 'DSH' | 'KNZ' | 'GLOBAL';
  valid_from: string;
  valid_to: string;
  usage_limit?: number;
  usage_count: number;
}

export interface OfferList {
  offers: Offer[];
  next_cursor?: string;
  prev_cursor?: string;
}

export interface Channel {
  id: string;
  name: string;
  type: 'sms' | 'whatsapp' | 'email' | 'push' | 'in_app';
  status: 'active' | 'inactive' | 'testing';
  stats?: {
    total_sent: number;
    total_delivered: number;
    delivery_rate: number;
  };
}

export interface AttributionMetric {
  channel: string;
  conversions: number;
  revenue: {
    amount: string;
    currency: string;
  };
  conversion_rate: number;
  cost?: {
    amount: string;
    currency: string;
  };
  roi?: number;
}

export interface AttributionData {
  metrics: AttributionMetric[];
  total_conversions: number;
  total_revenue: {
    amount: string;
    currency: string;
  };
  attribution_model: string;
}

export interface MarketingMetric {
  period: string;
  reach: number;
  conversions: number;
  revenue?: {
    amount: string;
    currency: string;
  };
  conversion_rate?: number;
  roi?: number;
}

export interface MarketingMetrics {
  metrics: MarketingMetric[];
  summary?: {
    total_campaigns: number;
    total_reach: number;
    total_conversions: number;
    total_revenue: {
      amount: string;
      currency: string;
    };
    avg_conversion_rate: number;
    overall_roi: number;
  };
}

export interface MarketingPartner {
  partner_id: string;
  name: string;
  status: 'active' | 'pending' | 'inactive';
  store_count: number;
  total_sales: {
    amount: string;
    currency: string;
  };
  commission_revenue: {
    amount: string;
    currency: string;
  };
  performance_score?: number;
}

/**
 * Hook to get marketing statistics
 */
export function useMarketingStats(dateFrom?: string, dateTo?: string) {
  const [stats, setStats] = useState<MarketingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (dateFrom) params.append('dateFrom', dateFrom);
        if (dateTo) params.append('dateTo', dateTo);
        const url = `/api/mkt/stats${params.toString() ? `?${params.toString()}` : ''}`;
        const response = await apiGet<MarketingStats>(url);
        setStats(response);
      } catch (err) {
        console.error('Failed to fetch marketing stats, using fallback data:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        // Fallback data
        setStats({
          activeCampaigns: 12,
          totalReach: 125000,
          conversionRate: 4.5,
          activeOffers: 8,
          totalBudget: { amount: '50000', currency: 'ILS' },
          spentBudget: { amount: '32000', currency: 'ILS' },
          roi: 15.5,
        });
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [dateFrom, dateTo]);

  return { stats, loading, error };
}

/**
 * Hook to manage campaigns
 */
export function useCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchCampaigns = useCallback(async (cursor?: string, limit?: number) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (cursor) params.append('cursor', cursor);
      if (limit) params.append('limit', limit.toString());
      const url = `/api/mkt/campaigns${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<CampaignList>(url);
      setCampaigns(response.campaigns);
      return response;
    } catch (err) {
      console.error('Failed to fetch campaigns, using fallback data:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      // Fallback data
      const fallbackCampaigns: Campaign[] = [
        {
          id: 'CMP-001',
          name: 'حملة رمضان',
          status: 'active',
          reach: 45000,
          budget: { amount: '5000', currency: 'ILS' },
          created_at: new Date().toISOString(),
        },
        {
          id: 'CMP-002',
          name: 'عرض الصيف',
          status: 'scheduled',
          budget: { amount: '3000', currency: 'ILS' },
          created_at: new Date().toISOString(),
        },
        {
          id: 'CMP-003',
          name: 'خصم المستخدم الجديد',
          status: 'active',
          reach: 23000,
          budget: { amount: '2500', currency: 'ILS' },
          created_at: new Date().toISOString(),
        },
      ];
      setCampaigns(fallbackCampaigns);
      return { campaigns: fallbackCampaigns };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const createCampaign = useCallback(async (data: unknown) => {
    try {
      setError(null);
      const response = await apiPost<Campaign>('/api/mkt/campaigns', data);
      setCampaigns((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const updateCampaign = useCallback(async (campaignId: string, data: unknown) => {
    try {
      setError(null);
      const response = await apiPatch<Campaign>(`/api/mkt/campaigns/${campaignId}`, data);
      setCampaigns((prev) => prev.map((c) => (c.id === campaignId ? response : c)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const sendCampaign = useCallback(async (campaignId: string, data: unknown) => {
    try {
      setError(null);
      const response = await apiPost<Campaign>(`/api/mkt/campaigns/${campaignId}/send`, data);
      setCampaigns((prev) => prev.map((c) => (c.id === campaignId ? response : c)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    campaigns,
    loading,
    error,
    fetchCampaigns,
    createCampaign,
    updateCampaign,
    sendCampaign,
  };
}

/**
 * Hook to manage offers and coupons
 */
export function useOffers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchOffers = useCallback(async (filters?: {
    cursor?: string;
    limit?: number;
    status?: string;
    service?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.cursor) params.append('cursor', filters.cursor);
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.service) params.append('service', filters.service);
      const url = `/api/mkt/offers${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await apiGet<OfferList>(url);
      setOffers(response.offers);
      return response;
    } catch (err) {
      console.error('Failed to fetch offers, using fallback data:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
      // Fallback data
      const fallbackOffers: Offer[] = [
        {
          id: 'OFF-001',
          code: 'RAMADAN2025',
          name: 'خصم رمضان 25%',
          type: 'percentage',
          discount: 25,
          status: 'active',
          service: 'DSH',
          valid_from: new Date().toISOString(),
          valid_to: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          usage_limit: 1000,
          usage_count: 234,
        },
        {
          id: 'OFF-002',
          code: 'SUMMER50',
          name: 'عرض الصيف 50 شيكل',
          type: 'fixed',
          discount: 50,
          status: 'active',
          service: 'KNZ',
          valid_from: new Date().toISOString(),
          valid_to: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
          usage_limit: 500,
          usage_count: 89,
        },
        {
          id: 'OFF-003',
          code: 'FREESHIP',
          name: 'شحن مجاني',
          type: 'free_shipping',
          discount: 0,
          status: 'active',
          service: 'GLOBAL',
          valid_from: new Date().toISOString(),
          valid_to: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
          usage_count: 567,
        },
      ];
      setOffers(fallbackOffers);
      return { offers: fallbackOffers };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  const createOffer = useCallback(async (data: unknown) => {
    try {
      setError(null);
      const response = await apiPost<Offer>('/api/mkt/offers', data);
      setOffers((prev) => [response, ...prev]);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const updateOffer = useCallback(async (offerId: string, data: unknown) => {
    try {
      setError(null);
      const response = await apiPatch<Offer>(`/api/mkt/offers/${offerId}`, data);
      setOffers((prev) => prev.map((o) => (o.id === offerId ? response : o)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const deleteOffer = useCallback(async (offerId: string) => {
    try {
      setError(null);
      await apiDelete(`/api/mkt/offers/${offerId}`);
      setOffers((prev) => prev.filter((o) => o.id !== offerId));
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return {
    offers,
    loading,
    error,
    fetchOffers,
    createOffer,
    updateOffer,
    deleteOffer,
  };
}

/**
 * Hook to manage channels
 */
export function useChannels() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchChannels() {
      try {
        setLoading(true);
        setError(null);
        const response = await apiGet<{ channels: Channel[] }>('/api/mkt/channels');
        setChannels(response.channels);
      } catch (err) {
        console.error('Failed to fetch channels, using fallback data:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        // Fallback data
        const fallbackChannels: Channel[] = [
          {
            id: 'sms',
            name: 'SMS',
            type: 'sms',
            status: 'active',
            stats: {
              total_sent: 125000,
              total_delivered: 118750,
              delivery_rate: 0.95,
            },
          },
          {
            id: 'whatsapp',
            name: 'WhatsApp',
            type: 'whatsapp',
            status: 'active',
            stats: {
              total_sent: 89000,
              total_delivered: 84550,
              delivery_rate: 0.95,
            },
          },
          {
            id: 'email',
            name: 'Email',
            type: 'email',
            status: 'active',
            stats: {
              total_sent: 234000,
              total_delivered: 210600,
              delivery_rate: 0.90,
            },
          },
          {
            id: 'push',
            name: 'Push Notifications',
            type: 'push',
            status: 'active',
            stats: {
              total_sent: 456000,
              total_delivered: 410400,
              delivery_rate: 0.90,
            },
          },
        ];
        setChannels(fallbackChannels);
      } finally {
        setLoading(false);
      }
    }

    fetchChannels();
  }, []);

  const updateChannel = useCallback(async (channelId: string, data: unknown) => {
    try {
      setError(null);
      const response = await apiPatch<Channel>(`/api/mkt/channels/${channelId}`, data);
      setChannels((prev) => prev.map((c) => (c.id === channelId ? response : c)));
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  return { channels, loading, error, updateChannel };
}

/**
 * Hook to get attribution data
 */
export function useAttribution(filters?: {
  dateFrom?: string;
  dateTo?: string;
  campaign_id?: string;
  channel?: string;
}) {
  const [attribution, setAttribution] = useState<AttributionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchAttribution() {
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
        if (filters?.dateTo) params.append('dateTo', filters.dateTo);
        if (filters?.campaign_id) params.append('campaign_id', filters.campaign_id);
        if (filters?.channel) params.append('channel', filters.channel);
        const url = `/api/mkt/attribution${params.toString() ? `?${params.toString()}` : ''}`;
        const response = await apiGet<AttributionData>(url);
        setAttribution(response);
      } catch (err) {
        console.error('Failed to fetch attribution, using fallback data:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        // Fallback data
        const fallbackAttribution: AttributionData = {
          metrics: [
            {
              channel: 'SMS',
              conversions: 1250,
              revenue: { amount: '125000', currency: 'ILS' },
              conversion_rate: 1.0,
              cost: { amount: '5000', currency: 'ILS' },
              roi: 24.0,
            },
            {
              channel: 'WhatsApp',
              conversions: 890,
              revenue: { amount: '89000', currency: 'ILS' },
              conversion_rate: 1.0,
              cost: { amount: '3500', currency: 'ILS' },
              roi: 24.4,
            },
            {
              channel: 'Email',
              conversions: 2340,
              revenue: { amount: '234000', currency: 'ILS' },
              conversion_rate: 1.0,
              cost: { amount: '2000', currency: 'ILS' },
              roi: 116.0,
            },
          ],
          total_conversions: 4480,
          total_revenue: { amount: '448000', currency: 'ILS' },
          attribution_model: 'last_touch',
        };
        setAttribution(fallbackAttribution);
      } finally {
        setLoading(false);
      }
    }

    fetchAttribution();
  }, [filters?.dateFrom, filters?.dateTo, filters?.campaign_id, filters?.channel]);

  return { attribution, loading, error };
}

/**
 * Hook to get marketing metrics
 */
export function useMarketingMetrics(filters?: {
  dateFrom?: string;
  dateTo?: string;
  groupBy?: 'day' | 'week' | 'month' | 'campaign' | 'channel';
}) {
  const [metrics, setMetrics] = useState<MarketingMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchMetrics() {
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
        if (filters?.dateTo) params.append('dateTo', filters.dateTo);
        if (filters?.groupBy) params.append('groupBy', filters.groupBy);
        const url = `/api/mkt/metrics${params.toString() ? `?${params.toString()}` : ''}`;
        const response = await apiGet<MarketingMetrics>(url);
        setMetrics(response);
      } catch (err) {
        console.error('Failed to fetch metrics, using fallback data:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        // Fallback data
        const fallbackMetrics: MarketingMetrics = {
          metrics: [
            {
              period: '2025-01-15',
              reach: 125000,
              conversions: 5625,
              revenue: { amount: '562500', currency: 'ILS' },
              conversion_rate: 4.5,
              roi: 15.5,
            },
          ],
          summary: {
            total_campaigns: 12,
            total_reach: 125000,
            total_conversions: 5625,
            total_revenue: { amount: '562500', currency: 'ILS' },
            avg_conversion_rate: 4.5,
            overall_roi: 15.5,
          },
        };
        setMetrics(fallbackMetrics);
      } finally {
        setLoading(false);
      }
    }

    fetchMetrics();
  }, [filters?.dateFrom, filters?.dateTo, filters?.groupBy]);

  return { metrics, loading, error };
}

/**
 * Hook to get marketing partner performance
 */
export function useMarketingPartners(filters?: {
  cursor?: string;
  limit?: number;
  status?: string;
}) {
  const [partners, setPartners] = useState<MarketingPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchPartners() {
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (filters?.cursor) params.append('cursor', filters.cursor);
        if (filters?.limit) params.append('limit', filters.limit.toString());
        if (filters?.status) params.append('status', filters.status);
        const url = `/api/mkt/partners${params.toString() ? `?${params.toString()}` : ''}`;
        const response = await apiGet<{ partners: MarketingPartner[] }>(url);
        setPartners(response.partners);
      } catch (err) {
        console.error('Failed to fetch partners:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    }

    fetchPartners();
  }, [filters?.cursor, filters?.limit, filters?.status]);

  return { partners, loading, error };
}

