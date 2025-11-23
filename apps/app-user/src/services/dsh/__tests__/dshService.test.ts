/**
 * DSH Service Tests - Updated for SDK Migration
 * 
 * Tests for dshService using @bthwani/api-clients
 */

import { dshService } from '../dshService';
import { dshClient, ServiceDisabledError, EndpointDisabledError } from '@bthwani/api-clients';
import { colors } from '../../../lib/tokens';


// Mock the SDK client
jest.mock('@bthwani/api-clients', () => ({
  dshClient: {
    dsh_orders_list: jest.fn(),
    dsh_order_get: jest.fn(),
    dsh_orders_create: jest.fn(),
    dsh_orders_update: jest.fn(),
    dsh_orders_cancel: jest.fn(),
    dsh_quotes_create: jest.fn(),
    dsh_orders_track: jest.fn(),
    dsh_chat_list: jest.fn(),
    dsh_chat_send: jest.fn(),
    dsh_chat_read_ack: jest.fn(),
    dsh_notes_list: jest.fn(),
    dsh_notes_create: jest.fn(),
  },
  ServiceDisabledError: class ServiceDisabledError extends Error {
    constructor(message: string) {
      super(message);
      this.name = 'ServiceDisabledError';
    }
  },
  EndpointDisabledError: class EndpointDisabledError extends Error {
    constructor(message: string) {
      super(message);
      this.name = 'EndpointDisabledError';
    }
  },
}));

describe('DshService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getOrders', () => {
    it('should fetch orders list successfully', async () => {
      const mockResponse = {
        data: {
          items: [],
          total: 0,
          page: 1,
          limit: 20,
        },
      };

      (dshClient.dsh_orders_list as jest.Mock).mockResolvedValue(mockResponse);

      const result = await dshService.getOrders(1, 20);

      expect(dshClient.dsh_orders_list).toHaveBeenCalledWith({
        params: { page: 1, limit: 20 },
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should handle service disabled error', async () => {
      (dshClient.dsh_orders_list as jest.Mock).mockRejectedValue(
        new ServiceDisabledError('DSH service is disabled')
      );

      await expect(dshService.getOrders()).rejects.toThrow(
        'DSH service is currently unavailable. Please try again later.'
      );
    });

    it('should handle endpoint disabled error', async () => {
      (dshClient.dsh_orders_list as jest.Mock).mockRejectedValue(
        new EndpointDisabledError('Endpoint is disabled')
      );

      await expect(dshService.getOrders()).rejects.toThrow(
        'DSH service is currently unavailable. Please try again later.'
      );
    });
  });

  describe('getOrderDetails', () => {
    it('should fetch order details successfully', async () => {
      const mockOrder = {
        id: 'order-123',
        status: 'pending',
      };

      const mockResponse = { data: mockOrder };
      (dshClient.dsh_order_get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await dshService.getOrderDetails('order-123');

      expect(dshClient.dsh_order_get).toHaveBeenCalledWith({
        params: { order_id: 'order-123' },
      });
      expect(result).toEqual(mockOrder);
    });
  });

  describe('createOrder', () => {
    it('should create order successfully', async () => {
      const mockRequest = {
        items: [],
        deliveryAddress: '123 Main St',
      };

      const mockOrder = {
        id: 'order-123',
        status: 'pending',
      };

      const mockResponse = { data: mockOrder };
      (dshClient.dsh_orders_create as jest.Mock).mockResolvedValue(mockResponse);

      const result = await dshService.createOrder(mockRequest);

      expect(dshClient.dsh_orders_create).toHaveBeenCalledWith({
        data: mockRequest,
      });
      expect(result).toEqual(mockOrder);
    });
  });

  describe('cancelOrder', () => {
    it('should cancel order successfully', async () => {
      (dshClient.dsh_orders_cancel as jest.Mock).mockResolvedValue({});

      await dshService.cancelOrder('order-123', 'reason-1', 'Note');

      expect(dshClient.dsh_orders_cancel).toHaveBeenCalledWith({
        params: { order_id: 'order-123' },
        data: { reasonId: 'reason-1', note: 'Note' },
      });
    });
  });

  describe('getChatMessages', () => {
    it('should fetch chat messages successfully', async () => {
      const mockMessages = [
        { id: 'msg-1', text: 'Hello' },
        { id: 'msg-2', text: 'Hi' },
      ];

      const mockResponse = { data: mockMessages };
      (dshClient.dsh_chat_list as jest.Mock).mockResolvedValue(mockResponse);

      const result = await dshService.getChatMessages('order-123');

      expect(dshClient.dsh_chat_list).toHaveBeenCalledWith({
        params: { order_id: 'order-123' },
      });
      expect(result).toEqual(mockMessages);
    });
  });

  describe('sendChatMessage', () => {
    it('should send chat message successfully', async () => {
      const mockMessage = {
        id: 'msg-1',
        text: 'Hello',
      };

      const mockResponse = { data: mockMessage };
      (dshClient.dsh_chat_send as jest.Mock).mockResolvedValue(mockResponse);

      const result = await dshService.sendChatMessage('order-123', 'Hello');

      expect(dshClient.dsh_chat_send).toHaveBeenCalledWith({
        params: { order_id: 'order-123' },
        data: { message: 'Hello' },
      });
      expect(result).toEqual(mockMessage);
    });
  });
});

