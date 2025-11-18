import {apiClient} from '../api/client';
import {API_ENDPOINTS} from '../../constants/api';
import {
  Booking,
  Offer,
  BookingActionRequest,
  SendMessageRequest,
  ChatMessage,
} from '../../types/arb';
import {PaginatedResponse} from '../../types';

class ArbService {
  // Bookings
  async getBookings(
    status?: string,
    page = 1,
    limit = 20,
  ): Promise<PaginatedResponse<Booking>> {
    return apiClient.get(API_ENDPOINTS.ARB.BOOKINGS, {
      params: {status, page, limit},
    });
  }

  async getBookingDetails(bookingId: string): Promise<Booking> {
    return apiClient.get(API_ENDPOINTS.ARB.BOOKING_DETAILS(bookingId));
  }

  async confirmBooking(
    bookingId: string,
    request?: BookingActionRequest,
  ): Promise<Booking> {
    return apiClient.post(
      `${API_ENDPOINTS.ARB.BOOKING_DETAILS(bookingId)}/confirm`,
      request,
    );
  }

  async rejectBooking(
    bookingId: string,
    request: BookingActionRequest,
  ): Promise<void> {
    return apiClient.post(
      `${API_ENDPOINTS.ARB.BOOKING_DETAILS(bookingId)}/reject`,
      request,
    );
  }

  // Chat
  async getChatMessages(bookingId: string): Promise<ChatMessage[]> {
    return apiClient.get(API_ENDPOINTS.ARB.BOOKING_CHAT(bookingId));
  }

  async sendChatMessage(
    bookingId: string,
    request: SendMessageRequest,
  ): Promise<ChatMessage> {
    return apiClient.post(API_ENDPOINTS.ARB.BOOKING_CHAT(bookingId), request);
  }

  // Escrow
  async getEscrowStatus(bookingId: string): Promise<any> {
    return apiClient.get(API_ENDPOINTS.ARB.ESCROW_STATUS(bookingId));
  }
}

export const arbService = new ArbService();

