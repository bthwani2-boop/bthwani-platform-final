import { create } from 'zustand';
import {
  EsfRequest,
  EsfMatch,
  EsfMessage,
  CreateRequestRequest,
  UpdateAvailabilityRequest,
  SendMessageRequest,
} from '../types/esf';
import { esfService } from '../services/esf/esfService';
import { colors } from '../../../lib/tokens';


interface EsfState {
  // Requests
  requests: EsfRequest[];
  selectedRequest: EsfRequest | null;
  requestsLoading: boolean;
  requestsError: string | null;

  // Matches
  matches: EsfMatch[];
  selectedMatch: EsfMatch | null;
  matchesLoading: boolean;

  // Messages
  messages: EsfMessage[];
  messagesLoading: boolean;

  // Availability
  availability: {
    status: string;
    bloodTypes?: string[];
    location?: {
      city: string;
      region: string;
    };
  } | null;
  availabilityLoading: boolean;

  // Actions - Requests
  fetchRequests: () => Promise<void>;
  createRequest: (request: CreateRequestRequest) => Promise<EsfRequest>;
  cancelRequest: (requestId: string) => Promise<void>;

  // Matches
  fetchMatches: () => Promise<void>;
  selectMatch: (matchId: string) => Promise<void>;

  // Messages
  fetchMessages: (matchId: string) => Promise<void>;
  sendMessage: (matchId: string, request: SendMessageRequest) => Promise<void>;

  // Availability
  fetchAvailability: () => Promise<void>;
  updateAvailability: (request: UpdateAvailabilityRequest) => Promise<void>;

  // Utils
  setSelectedRequest: (request: EsfRequest | null) => void;
  setSelectedMatch: (match: EsfMatch | null) => void;
  clearError: () => void;
}

export const useEsfStore = create<EsfState>((set, get) => ({
  // Initial state
  requests: [],
  selectedRequest: null,
  requestsLoading: false,
  requestsError: null,

  matches: [],
  selectedMatch: null,
  matchesLoading: false,

  messages: [],
  messagesLoading: false,

  availability: null,
  availabilityLoading: false,

  // Requests
  fetchRequests: async () => {
    set({ requestsLoading: true, requestsError: null });
    try {
      const requests = await esfService.getRequests();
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

  createRequest: async (request: CreateRequestRequest) => {
    set({ requestsLoading: true, requestsError: null });
    try {
      const newRequest = await esfService.createRequest(request);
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
      await esfService.cancelRequest(requestId);
      await get().fetchRequests();
      set({ requestsLoading: false });
    } catch (error: any) {
      set({
        requestsLoading: false,
        requestsError: error.message || 'فشل إلغاء الطلب',
      });
      throw error;
    }
  },

  // Matches
  fetchMatches: async () => {
    set({ matchesLoading: true });
    try {
      const matches = await esfService.getMatches();
      set({
        matches,
        matchesLoading: false,
      });
    } catch (error: any) {
      set({ matchesLoading: false });
      console.error('Matches error:', error);
    }
  },

  selectMatch: async (matchId: string) => {
    const match = get().matches.find(m => m.id === matchId);
    if (match) {
      set({ selectedMatch: match });
    }
  },

  // Messages
  fetchMessages: async (matchId: string) => {
    set({ messagesLoading: true });
    try {
      const messages = await esfService.getMessages(matchId);
      set({
        messages,
        messagesLoading: false,
      });
    } catch (error: any) {
      set({ messagesLoading: false });
      console.error('Messages error:', error);
    }
  },

  sendMessage: async (matchId: string, request: SendMessageRequest) => {
    try {
      await esfService.sendMessage(matchId, request);
      await get().fetchMessages(matchId);
    } catch (error: any) {
      console.error('Send message error:', error);
      throw error;
    }
  },

  // Availability
  fetchAvailability: async () => {
    set({ availabilityLoading: true });
    try {
      const availability = await esfService.getAvailability();
      set({
        availability,
        availabilityLoading: false,
      });
    } catch (error: any) {
      set({ availabilityLoading: false });
      console.error('Availability error:', error);
    }
  },

  updateAvailability: async (request: UpdateAvailabilityRequest) => {
    set({ availabilityLoading: true });
    try {
      const availability = await esfService.updateAvailability(request);
      set({
        availability,
        availabilityLoading: false,
      });
    } catch (error: any) {
      set({ availabilityLoading: false });
      console.error('Update availability error:', error);
      throw error;
    }
  },

  // Utils
  setSelectedRequest: (request: EsfRequest | null) => {
    set({ selectedRequest: request });
  },

  setSelectedMatch: (match: EsfMatch | null) => {
    set({ selectedMatch: match });
  },

  clearError: () => {
    set({ requestsError: null });
  },
}));
