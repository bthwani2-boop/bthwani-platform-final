import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../../constants/api';
import {
import { colors } from '../../../lib/tokens';

  AmnQuote,
  AmnTrip,
  AmnRide,
  AmnPlace,
  CreateQuoteRequest,
  CreateTripRequest,
  RateTripRequest,
  TrackingInfo,
} from '../../types/amn';

class AmnService {
  // Quotes
  async createQuote(request: CreateQuoteRequest): Promise<AmnQuote> {
    return apiClient.post(API_ENDPOINTS.AMN.QUOTES, request);
  }

  // Trips
  async getTrips(): Promise<AmnTrip[]> {
    return apiClient.get(API_ENDPOINTS.AMN.TRIPS);
  }

  async getTripDetails(tripId: string): Promise<AmnTrip> {
    return apiClient.get(API_ENDPOINTS.AMN.TRIP_DETAILS(tripId));
  }

  async createTrip(request: CreateTripRequest): Promise<AmnTrip> {
    return apiClient.post(API_ENDPOINTS.AMN.TRIPS, request);
  }

  async cancelTrip(tripId: string): Promise<void> {
    return apiClient.post(`${API_ENDPOINTS.AMN.TRIP_DETAILS(tripId)}/cancel`);
  }

  async getTracking(tripId: string): Promise<TrackingInfo> {
    return apiClient.get(API_ENDPOINTS.AMN.TRIP_TRACKING(tripId));
  }

  async rateTrip(tripId: string, request: RateTripRequest): Promise<void> {
    return apiClient.post(API_ENDPOINTS.AMN.TRIP_RATE(tripId), request);
  }

  async triggerSOS(tripId: string): Promise<void> {
    return apiClient.post(API_ENDPOINTS.AMN.TRIP_SOS(tripId));
  }

  // Rides
  async getRides(): Promise<AmnRide[]> {
    return apiClient.get(API_ENDPOINTS.AMN.RIDES);
  }

  // Places
  async searchPlaces(query: string): Promise<AmnPlace[]> {
    return apiClient.get(API_ENDPOINTS.AMN.PLACES, {
      params: { q: query },
    });
  }
}

export const amnService = new AmnService();
