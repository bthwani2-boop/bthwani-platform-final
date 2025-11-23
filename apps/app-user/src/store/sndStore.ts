import { create } from 'zustand';
import { SndRequest, TrackingInfo, CreateRequestRequest } from '../types/snd';
import { sndService } from '../services/snd/sndService';
import { colors } from '../../../lib/tokens';


interface SndState {
  // Requests
  requests: SndRequest[];
  selectedRequest: SndRequest | null;
  requestsLoading: boolean;
  requestsError: string | null;

  // Tracking
  trackingInfo: TrackingInfo | null;

  // Actions
  fetchRequests: () => Promise<void>;
  fetchRequestDetails: (requestId: string) => Promise<void>;
  createRequest: (request: CreateRequestRequest) => Promise<SndRequest>;
  cancelRequest: (requestId: string) => Promise<void>;
  fetchTracking: (requestId: string) => Promise<void>;
  startTracking: (requestId: string) => void;
  stopTracking: () => void;

  // Utils
  setSelectedRequest: (request: SndRequest | null) => void;
  clearError: () => void;
}

export const useSndStore = create<SndState>((set, get) => ({
  // Initial state
  requests: [],
  selectedRequest: null,
  requestsLoading: false,
  requestsError: null,

  trackingInfo: null,

  // Actions
  fetchRequests: async () => {
    set({ requestsLoading: true, requestsError: null });
    try {
      const requests = await sndService.getRequests();
      set({
        requests,
        requestsLoading: false,
      });
    } catch (error: any) {
      set({
        requestsLoading: false,
        requestsError: error.message || 'فشل تحميل الطلبات',
      });
    }
  },

  fetchRequestDetails: async (requestId: string) => {
    set({ requestsLoading: true, requestsError: null });
    try {
      const request = await sndService.getRequestDetails(requestId);
      set({
        selectedRequest: request,
        requestsLoading: false,
      });
    } catch (error: any) {
      set({
        requestsLoading: false,
        requestsError: error.message || 'فشل تحميل تفاصيل الطلب',
      });
    }
  },

  createRequest: async (request: CreateRequestRequest) => {
    set({ requestsLoading: true, requestsError: null });
    try {
      const newRequest = await sndService.createRequest(request);
      set({
        selectedRequest: newRequest,
        requests: [newRequest, ...get().requests],
        requestsLoading: false,
      });
      return newRequest;
    } catch (error: any) {
      set({
        requestsLoading: false,
        requestsError: error.message || 'فشل إنشاء الطلب',
      });
      throw error;
    }
  },

  cancelRequest: async (requestId: string) => {
    set({ requestsLoading: true, requestsError: null });
    try {
      await sndService.cancelRequest(requestId);
      await get().fetchRequestDetails(requestId);
      set({ requestsLoading: false });
    } catch (error: any) {
      set({
        requestsLoading: false,
        requestsError: error.message || 'فشل إلغاء الطلب',
      });
      throw error;
    }
  },

  fetchTracking: async (requestId: string) => {
    try {
      const tracking = await sndService.getTracking(requestId);
      set({ trackingInfo: tracking });
    } catch (error: any) {
      console.error('Tracking error:', error);
    }
  },

  startTracking: (requestId: string) => {
    // Start polling tracking info
    const interval = setInterval(() => {
      get().fetchTracking(requestId);
    }, 5000);

    // TODO: Store interval ID for cleanup
  },

  stopTracking: () => {
    set({ trackingInfo: null });
  },

  // Utils
  setSelectedRequest: (request: SndRequest | null) => {
    set({ selectedRequest: request });
  },

  clearError: () => {
    set({ requestsError: null });
  },
}));
