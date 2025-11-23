import { create } from 'zustand';
import {
  AmnQuote,
  AmnTrip,
  AmnRide,
  AmnPlace,
  CreateQuoteRequest,
  CreateTripRequest,
  RateTripRequest,
  TrackingInfo,
} from '../types/amn';
import { amnService } from '../services/amn/amnService';
import { colors } from '../../../lib/tokens';


interface AmnState {
  // Quotes
  quotes: AmnQuote[];
  selectedQuote: AmnQuote | null;
  quotesLoading: boolean;
  quotesError: string | null;

  // Trips
  trips: AmnTrip[];
  selectedTrip: AmnTrip | null;
  tripsLoading: boolean;
  tripsError: string | null;

  // Rides
  rides: AmnRide[];
  ridesLoading: boolean;

  // Tracking
  trackingInfo: TrackingInfo | null;

  // Places
  places: AmnPlace[];
  placesLoading: boolean;

  // Actions - Quotes
  createQuote: (request: CreateQuoteRequest) => Promise<AmnQuote>;
  clearQuote: () => void;

  // Trips
  fetchTrips: () => Promise<void>;
  fetchTripDetails: (tripId: string) => Promise<void>;
  createTrip: (request: CreateTripRequest) => Promise<AmnTrip>;
  cancelTrip: (tripId: string) => Promise<void>;
  rateTrip: (tripId: string, request: RateTripRequest) => Promise<void>;
  triggerSOS: (tripId: string) => Promise<void>;

  // Rides
  fetchRides: () => Promise<void>;

  // Tracking
  fetchTracking: (tripId: string) => Promise<void>;
  startTracking: (tripId: string) => void;
  stopTracking: () => void;

  // Places
  searchPlaces: (query: string) => Promise<AmnPlace[]>;

  // Utils
  setSelectedQuote: (quote: AmnQuote | null) => void;
  setSelectedTrip: (trip: AmnTrip | null) => void;
  clearError: () => void;
}

export const useAmnStore = create<AmnState>((set, get) => ({
  // Initial state
  quotes: [],
  selectedQuote: null,
  quotesLoading: false,
  quotesError: null,

  trips: [],
  selectedTrip: null,
  tripsLoading: false,
  tripsError: null,

  rides: [],
  ridesLoading: false,

  trackingInfo: null,

  places: [],
  placesLoading: false,

  // Quotes
  createQuote: async (request: CreateQuoteRequest) => {
    set({ quotesLoading: true, quotesError: null });
    try {
      const quote = await amnService.createQuote(request);
      set({
        selectedQuote: quote,
        quotes: [quote, ...get().quotes],
        quotesLoading: false,
      });
      return quote;
    } catch (error: any) {
      set({
        quotesLoading: false,
        quotesError: error.message || 'فشل إنشاء عرض السعر',
      });
      throw error;
    }
  },

  clearQuote: () => {
    set({ selectedQuote: null });
  },

  // Trips
  fetchTrips: async () => {
    set({ tripsLoading: true, tripsError: null });
    try {
      const trips = await amnService.getTrips();
      set({
        trips,
        tripsLoading: false,
      });
    } catch (error: any) {
      set({
        tripsLoading: false,
        tripsError: error.message || 'فشل تحميل الرحلات',
      });
    }
  },

  fetchTripDetails: async (tripId: string) => {
    set({ tripsLoading: true, tripsError: null });
    try {
      const trip = await amnService.getTripDetails(tripId);
      set({
        selectedTrip: trip,
        tripsLoading: false,
      });
    } catch (error: any) {
      set({
        tripsLoading: false,
        tripsError: error.message || 'فشل تحميل تفاصيل الرحلة',
      });
    }
  },

  createTrip: async (request: CreateTripRequest) => {
    set({ tripsLoading: true, tripsError: null });
    try {
      const trip = await amnService.createTrip(request);
      set({
        selectedTrip: trip,
        trips: [trip, ...get().trips],
        tripsLoading: false,
      });
      return trip;
    } catch (error: any) {
      set({
        tripsLoading: false,
        tripsError: error.message || 'فشل إنشاء الرحلة',
      });
      throw error;
    }
  },

  cancelTrip: async (tripId: string) => {
    set({ tripsLoading: true, tripsError: null });
    try {
      await amnService.cancelTrip(tripId);
      await get().fetchTripDetails(tripId);
      set({ tripsLoading: false });
    } catch (error: any) {
      set({
        tripsLoading: false,
        tripsError: error.message || 'فشل إلغاء الرحلة',
      });
      throw error;
    }
  },

  rateTrip: async (tripId: string, request: RateTripRequest) => {
    try {
      await amnService.rateTrip(tripId, request);
      await get().fetchTripDetails(tripId);
    } catch (error: any) {
      console.error('Rate trip error:', error);
      throw error;
    }
  },

  triggerSOS: async (tripId: string) => {
    try {
      await amnService.triggerSOS(tripId);
    } catch (error: any) {
      console.error('SOS error:', error);
      throw error;
    }
  },

  // Rides
  fetchRides: async () => {
    set({ ridesLoading: true });
    try {
      const rides = await amnService.getRides();
      set({
        rides,
        ridesLoading: false,
      });
    } catch (error: any) {
      set({ ridesLoading: false });
      console.error('Rides error:', error);
    }
  },

  // Tracking
  fetchTracking: async (tripId: string) => {
    try {
      const tracking = await amnService.getTracking(tripId);
      set({ trackingInfo: tracking });
    } catch (error: any) {
      console.error('Tracking error:', error);
    }
  },

  startTracking: (tripId: string) => {
    // Start polling tracking info
    const interval = setInterval(() => {
      get().fetchTracking(tripId);
    }, 5000);

    // Store interval ID for cleanup
    // TODO: Store interval ID and clear on stopTracking
  },

  stopTracking: () => {
    // Stop polling
    set({ trackingInfo: null });
  },

  // Places
  searchPlaces: async (query: string) => {
    set({ placesLoading: true });
    try {
      const places = await amnService.searchPlaces(query);
      set({
        places,
        placesLoading: false,
      });
      return places;
    } catch (error: any) {
      set({ placesLoading: false });
      console.error('Places search error:', error);
      throw error;
    }
  },

  // Utils
  setSelectedQuote: (quote: AmnQuote | null) => {
    set({ selectedQuote: quote });
  },

  setSelectedTrip: (trip: AmnTrip | null) => {
    set({ selectedTrip: trip });
  },

  clearError: () => {
    set({ quotesError: null, tripsError: null });
  },
}));
