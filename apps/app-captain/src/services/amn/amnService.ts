import {apiClient} from '../api/client';
import {API_ENDPOINTS} from '../../constants/api';
import {
  Trip,
  TripTracking,
  Quote,
  TripActionRequest,
} from '../../types/amn';
import {PaginatedResponse} from '../../types';

class AmnService {
  // Trips
  async getTrips(
    status?: string,
    page = 1,
    limit = 20,
  ): Promise<PaginatedResponse<Trip>> {
    return apiClient.get(API_ENDPOINTS.AMN.TRIPS, {
      params: {status, page, limit},
    });
  }

  async getTripDetails(tripId: string): Promise<Trip> {
    return apiClient.get(API_ENDPOINTS.AMN.TRIP_DETAILS(tripId));
  }

  async acceptTrip(
    tripId: string,
    request?: TripActionRequest,
  ): Promise<Trip> {
    return apiClient.post(API_ENDPOINTS.AMN.TRIP_ACCEPT(tripId), request);
  }

  async rejectTrip(tripId: string, request: TripActionRequest): Promise<void> {
    return apiClient.post(API_ENDPOINTS.AMN.TRIP_REJECT(tripId), request);
  }

  async startTrip(
    tripId: string,
    request?: TripActionRequest,
  ): Promise<Trip> {
    return apiClient.post(API_ENDPOINTS.AMN.TRIP_START(tripId), request);
  }

  async completeTrip(
    tripId: string,
    request?: TripActionRequest,
  ): Promise<Trip> {
    return apiClient.post(API_ENDPOINTS.AMN.TRIP_COMPLETE(tripId), request);
  }

  async getTracking(tripId: string): Promise<TripTracking> {
    return apiClient.get(API_ENDPOINTS.AMN.TRIP_TRACKING(tripId));
  }

  async sendSOS(tripId: string, request?: any): Promise<void> {
    return apiClient.post(API_ENDPOINTS.AMN.TRIP_SOS(tripId), request);
  }

  // Quotes
  async getQuotes(): Promise<Quote[]> {
    return apiClient.get(API_ENDPOINTS.AMN.QUOTES);
  }
}

export const amnService = new AmnService();

