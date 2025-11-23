import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../../constants/api';
import {
import { colors } from '../../../lib/tokens';

  ArbOffer,
  ArbBooking,
  ArbMessage,
  CreateBookingRequest,
  SendMessageRequest,
} from '../../types/arb';

class ArbService {
  // Offers
  async getOffers(params?: {
    search?: string;
    category?: string;
  }): Promise<ArbOffer[]> {
    return apiClient.get(API_ENDPOINTS.ARB.OFFERS, { params });
  }

  async getOfferDetails(offerId: string): Promise<ArbOffer> {
    // TODO: Add offer details endpoint when available
    return apiClient.get(`${API_ENDPOINTS.ARB.OFFERS}/${offerId}`);
  }

  // Bookings
  async getBookings(): Promise<ArbBooking[]> {
    return apiClient.get(API_ENDPOINTS.ARB.BOOKINGS);
  }

  async getBookingDetails(bookingId: string): Promise<ArbBooking> {
    return apiClient.get(API_ENDPOINTS.ARB.BOOKING_DETAILS(bookingId));
  }

  async createBooking(request: CreateBookingRequest): Promise<ArbBooking> {
    return apiClient.post(API_ENDPOINTS.ARB.BOOKINGS, request);
  }

  async cancelBooking(bookingId: string): Promise<void> {
    return apiClient.post(
      `${API_ENDPOINTS.ARB.BOOKING_DETAILS(bookingId)}/cancel`,
    );
  }

  // Messages
  async getMessages(bookingId: string): Promise<ArbMessage[]> {
    return apiClient.get(API_ENDPOINTS.ARB.BOOKING_CHAT(bookingId));
  }

  async sendMessage(
    bookingId: string,
    request: SendMessageRequest,
  ): Promise<ArbMessage> {
    return apiClient.post(API_ENDPOINTS.ARB.BOOKING_CHAT(bookingId), request);
  }

  // Escrow
  async getEscrowStatus(
    bookingId: string,
  ): Promise<{ status: string; amount: number; currency: string }> {
    return apiClient.get(API_ENDPOINTS.ARB.ESCROW_STATUS(bookingId));
  }
}

export const arbService = new ArbService();
