import { create } from 'zustand';
import {
  ArbOffer,
  ArbBooking,
  ArbMessage,
  CreateBookingRequest,
  SendMessageRequest,
  EscrowStatus,
} from '../types/arb';
import { arbService } from '../services/arb/arbService';
import { colors } from '../../../lib/tokens';


interface ArbState {
  // Offers
  offers: ArbOffer[];
  selectedOffer: ArbOffer | null;
  offersLoading: boolean;
  offersError: string | null;

  // Bookings
  bookings: ArbBooking[];
  selectedBooking: ArbBooking | null;
  bookingsLoading: boolean;
  bookingsError: string | null;

  // Messages
  messages: ArbMessage[];
  messagesLoading: boolean;

  // Actions - Offers
  fetchOffers: (params?: {
    search?: string;
    category?: string;
  }) => Promise<void>;
  fetchOfferDetails: (offerId: string) => Promise<void>;

  // Bookings
  fetchBookings: () => Promise<void>;
  fetchBookingDetails: (bookingId: string) => Promise<void>;
  createBooking: (request: CreateBookingRequest) => Promise<ArbBooking>;
  cancelBooking: (bookingId: string) => Promise<void>;

  // Messages
  fetchMessages: (bookingId: string) => Promise<void>;
  sendMessage: (
    bookingId: string,
    request: SendMessageRequest,
  ) => Promise<void>;

  // Escrow
  fetchEscrowStatus: (bookingId: string) => Promise<void>;

  // Utils
  setSelectedOffer: (offer: ArbOffer | null) => void;
  setSelectedBooking: (booking: ArbBooking | null) => void;
  clearError: () => void;
}

export const useArbStore = create<ArbState>((set, get) => ({
  // Initial state
  offers: [],
  selectedOffer: null,
  offersLoading: false,
  offersError: null,

  bookings: [],
  selectedBooking: null,
  bookingsLoading: false,
  bookingsError: null,

  messages: [],
  messagesLoading: false,

  // Offers
  fetchOffers: async (params = {}) => {
    set({ offersLoading: true, offersError: null });
    try {
      const offers = await arbService.getOffers(params);
      set({
        offers,
        offersLoading: false,
      });
    } catch (error: any) {
      set({
        offersLoading: false,
        offersError: error.message || 'فشل تحميل العروض',
      });
    }
  },

  fetchOfferDetails: async (offerId: string) => {
    set({ offersLoading: true, offersError: null });
    try {
      const offer = await arbService.getOfferDetails(offerId);
      set({
        selectedOffer: offer,
        offersLoading: false,
      });
    } catch (error: any) {
      set({
        offersLoading: false,
        offersError: error.message || 'فشل تحميل تفاصيل العرض',
      });
    }
  },

  // Bookings
  fetchBookings: async () => {
    set({ bookingsLoading: true, bookingsError: null });
    try {
      const bookings = await arbService.getBookings();
      set({
        bookings,
        bookingsLoading: false,
      });
    } catch (error: any) {
      set({
        bookingsLoading: false,
        bookingsError: error.message || 'فشل تحميل الحجوزات',
      });
    }
  },

  fetchBookingDetails: async (bookingId: string) => {
    set({ bookingsLoading: true, bookingsError: null });
    try {
      const booking = await arbService.getBookingDetails(bookingId);
      set({
        selectedBooking: booking,
        bookingsLoading: false,
      });
    } catch (error: any) {
      set({
        bookingsLoading: false,
        bookingsError: error.message || 'فشل تحميل تفاصيل الحجز',
      });
    }
  },

  createBooking: async (request: CreateBookingRequest) => {
    set({ bookingsLoading: true, bookingsError: null });
    try {
      const booking = await arbService.createBooking(request);
      set({
        selectedBooking: booking,
        bookings: [booking, ...get().bookings],
        bookingsLoading: false,
      });
      return booking;
    } catch (error: any) {
      set({
        bookingsLoading: false,
        bookingsError: error.message || 'فشل إنشاء الحجز',
      });
      throw error;
    }
  },

  cancelBooking: async (bookingId: string) => {
    set({ bookingsLoading: true, bookingsError: null });
    try {
      await arbService.cancelBooking(bookingId);
      await get().fetchBookingDetails(bookingId);
      set({ bookingsLoading: false });
    } catch (error: any) {
      set({
        bookingsLoading: false,
        bookingsError: error.message || 'فشل إلغاء الحجز',
      });
      throw error;
    }
  },

  // Messages
  fetchMessages: async (bookingId: string) => {
    set({ messagesLoading: true });
    try {
      const messages = await arbService.getMessages(bookingId);
      set({
        messages,
        messagesLoading: false,
      });
    } catch (error: any) {
      set({ messagesLoading: false });
      console.error('Messages error:', error);
    }
  },

  sendMessage: async (bookingId: string, request: SendMessageRequest) => {
    try {
      await arbService.sendMessage(bookingId, request);
      await get().fetchMessages(bookingId);
    } catch (error: any) {
      console.error('Send message error:', error);
      throw error;
    }
  },

  // Escrow
  fetchEscrowStatus: async (bookingId: string) => {
    try {
      const status = await arbService.getEscrowStatus(bookingId);
      const booking = get().selectedBooking;
      if (booking) {
        set({
          selectedBooking: {
            ...booking,
            escrowStatus: status.status as EscrowStatus,
          },
        });
      }
    } catch (error: any) {
      console.error('Escrow status error:', error);
    }
  },

  // Utils
  setSelectedOffer: (offer: ArbOffer | null) => {
    set({ selectedOffer: offer });
  },

  setSelectedBooking: (booking: ArbBooking | null) => {
    set({ selectedBooking: booking });
  },

  clearError: () => {
    set({ offersError: null, bookingsError: null });
  },
}));
