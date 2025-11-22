import { Test, TestingModule } from '@nestjs/testing';
import { DshCaptainsService } from './dsh-captains.service';
import { OrderRepository } from '../../infrastructure/repositories/order.repository';
import { LoggerService } from '@core/services/logger.service';
import { WltService } from '../../../../../src/shared/services/wlt.service';
import {
  OrderEntity,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../../infrastructure/entities/order.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('DshCaptainsService', () => {
  let service: DshCaptainsService;
  let orderRepository: jest.Mocked<OrderRepository>;
  let wltService: jest.Mocked<WltService>;

  beforeEach(async () => {
    const mockOrderRepository = {
      findOne: jest.fn(),
      findByStatus: jest.fn(),
      create: jest.fn(),
    };

    const mockWltService: jest.Mocked<WltService> = {
      authorizePayment: jest.fn(),
      capturePayment: jest.fn(),
      refundPayment: jest.fn(),
      createInternalTransfer: jest.fn().mockResolvedValue({
        transferId: 'itr_123',
        status: 'completed',
        amount: '500',
        currency: 'YER',
      }),
    } as unknown as jest.Mocked<WltService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DshCaptainsService,
        {
          provide: OrderRepository,
          useValue: mockOrderRepository,
        },
        {
          provide: LoggerService,
          useValue: {
            log: jest.fn(),
            error: jest.fn(),
          },
        },
        {
          provide: WltService,
          useValue: mockWltService,
        },
      ],
    }).compile();

    service = module.get<DshCaptainsService>(DshCaptainsService);
    orderRepository = module.get(OrderRepository);
    wltService = module.get(WltService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getProfile', () => {
    it('should return captain profile', async () => {
      const captainId = 'captain-123';
      const result = await service.getProfile(captainId);

      expect(result).toEqual({
        id: captainId,
        status: 'active',
      });
    });
  });

  describe('listOrders', () => {
    it('should return paginated orders for captain', async () => {
      const captainId = 'captain-123';
      const mockOrders: OrderEntity[] = Array(10).fill({
        id: 'order',
        captain_id: captainId,
        status: OrderStatus.ASSIGNED,
        created_at: new Date(),
      }) as OrderEntity[];

      orderRepository.findByStatus.mockResolvedValue(mockOrders);

      const result = await service.listOrders(captainId, { limit: 10 });

      expect(result.items).toHaveLength(10);
      expect(orderRepository.findByStatus).toHaveBeenCalled();
    });

    it('filters by provided status and surfaces next cursor', async () => {
      const captainId = 'captain-1';
      const older = new Date(Date.now() - 2000);
      const recent = new Date(Date.now() - 1000);
      const mockOrders: OrderEntity[] = [
        {
          id: 'order-1',
          captain_id: captainId,
          status: OrderStatus.DELIVERED,
          created_at: older,
        } as OrderEntity,
        {
          id: 'order-2',
          captain_id: captainId,
          status: OrderStatus.DELIVERED,
          created_at: recent,
        } as OrderEntity,
        {
          id: 'order-3',
          captain_id: 'other',
          status: OrderStatus.DELIVERED,
          created_at: recent,
        } as OrderEntity,
      ];
      orderRepository.findByStatus.mockResolvedValue(mockOrders);

      const result = await service.listOrders(captainId, {
        status: OrderStatus.DELIVERED,
        limit: 1,
      });

      expect(orderRepository.findByStatus).toHaveBeenCalledWith(OrderStatus.DELIVERED, 2);
      expect(result.items).toHaveLength(1);
      expect(result.nextCursor).toBeDefined();
    });
  });

  describe('getOrder', () => {
    it('should return order if found and assigned to captain', async () => {
      const captainId = 'captain-123';
      const orderId = 'order-123';
      const mockOrder: OrderEntity = {
        id: orderId,
        captain_id: captainId,
      } as OrderEntity;

      orderRepository.findOne.mockResolvedValue(mockOrder);

      const result = await service.getOrder(captainId, orderId);

      expect(result).toBe(mockOrder);
    });

    it('should throw NotFoundException if order not found', async () => {
      orderRepository.findOne.mockResolvedValue(null);

      await expect(service.getOrder('captain-123', 'non-existent')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if order not assigned to captain', async () => {
      const mockOrder: OrderEntity = {
        id: 'order-123',
        captain_id: 'other-captain',
      } as OrderEntity;

      orderRepository.findOne.mockResolvedValue(mockOrder);

      await expect(service.getOrder('captain-123', 'order-123')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('acceptOrder', () => {
    it('should accept order successfully', async () => {
      const captainId = 'captain-123';
      const orderId = 'order-123';
      const mockOrder: Partial<OrderEntity> = {
        id: orderId,
        customer_id: 'customer-123',
        status: OrderStatus.ASSIGNED,
        payment_method: PaymentMethod.WALLET,
        payment_status: PaymentStatus.PENDING,
        items: [],
        pricing: {
          subtotal: { amount: '1000', currency: 'YER' },
          total: { amount: '1000', currency: 'YER' },
        },
        created_at: new Date(),
        updated_at: new Date(),
      };
      const fullMockOrder = { ...mockOrder } as unknown as OrderEntity;

      orderRepository.findOne.mockResolvedValue(fullMockOrder);
      orderRepository.create.mockImplementation(async (order) => order as OrderEntity);

      const result = await service.acceptOrder(captainId, orderId);

      expect(result.captain_id).toBe(captainId);
      expect(result.status).toBe(OrderStatus.PICKED_UP);
    });

    it('should throw ForbiddenException if order not in assigned status', async () => {
      const mockOrder: OrderEntity = {
        id: 'order-123',
        status: OrderStatus.CONFIRMED,
      } as OrderEntity;

      orderRepository.findOne.mockResolvedValue(mockOrder);

      await expect(service.acceptOrder('captain-123', 'order-123')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('pickupOrder', () => {
    it('should mark order as picked up', async () => {
      const captainId = 'captain-123';
      const orderId = 'order-123';
      const mockOrder: OrderEntity = {
        id: orderId,
        captain_id: captainId,
        status: OrderStatus.ASSIGNED,
      } as OrderEntity;

      orderRepository.findOne.mockResolvedValue(mockOrder);
      orderRepository.create.mockImplementation(async (order) => order as OrderEntity);

      const result = await service.pickupOrder(captainId, orderId);

      expect(result.status).toBe(OrderStatus.PICKED_UP);
    });

    it('throws when order is not in a pickable status', async () => {
      const mockOrder: OrderEntity = {
        id: 'order',
        captain_id: 'captain-123',
        status: OrderStatus.DELIVERED,
      } as OrderEntity;
      orderRepository.findOne.mockResolvedValue(mockOrder);

      await expect(service.pickupOrder('captain-123', 'order')).rejects.toThrow(ForbiddenException);
    });
  });

  describe('deliverOrder', () => {
    it('should mark order as delivered', async () => {
      const captainId = 'captain-123';
      const orderId = 'order-123';
      const mockOrder: OrderEntity = {
        id: orderId,
        captain_id: captainId,
        status: OrderStatus.PICKED_UP,
      } as OrderEntity;

      orderRepository.findOne.mockResolvedValue(mockOrder);
      orderRepository.create.mockImplementation(async (order) => order as OrderEntity);

      const result = await service.deliverOrder(captainId, orderId, { signature: 'sig' });

      expect(result.status).toBe(OrderStatus.DELIVERED);
      expect(result.delivered_at).toBeDefined();
    });

    it('throws when delivering from invalid status', async () => {
      const mockOrder: OrderEntity = {
        id: 'order',
        captain_id: 'captain-123',
        status: OrderStatus.CONFIRMED,
      } as OrderEntity;
      orderRepository.findOne.mockResolvedValue(mockOrder);

      await expect(service.deliverOrder('captain-123', 'order', {})).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('applyWalletChange', () => {
    const captainId = 'captain-123';
    const orderId = 'order-123';
    const customerId = 'customer-123';

    beforeEach(() => {
      process.env.VAR_DSH_WALLET_CHANGE_ENABLED = 'true';
      process.env.VAR_DSH_WALLET_CHANGE_MAX_PER_ORDER_YER = '1000';
    });

    it('applies wallet change for delivered COD order within limits', async () => {
      const mockOrder: OrderEntity = {
        id: orderId,
        customer_id: customerId,
        captain_id: captainId,
        status: OrderStatus.DELIVERED,
        payment_method: PaymentMethod.CASH,
        pricing: {
          subtotal: { amount: '3500', currency: 'YER' },
          total: { amount: '3500', currency: 'YER' },
        },
      } as unknown as OrderEntity;

      orderRepository.findOne.mockResolvedValue(mockOrder);

      const result = await service.applyWalletChange(captainId, orderId, {
        amountYer: 500,
        reason: 'change',
      });

      expect(result.order).toBe(mockOrder);
      expect(result.transferId).toBeDefined();
      expect(wltService.createInternalTransfer).toHaveBeenCalledWith(
        expect.objectContaining({
          fromAccountId: captainId,
          toAccountId: customerId,
          amount: '500',
          currency: 'YER',
        }),
      );
    });

    it('rejects when amount exceeds per-order limit', async () => {
      const mockOrder: OrderEntity = {
        id: orderId,
        customer_id: customerId,
        captain_id: captainId,
        status: OrderStatus.DELIVERED,
        payment_method: PaymentMethod.CASH,
        pricing: {
          subtotal: { amount: '3500', currency: 'YER' },
          total: { amount: '3500', currency: 'YER' },
        },
      } as unknown as OrderEntity;
      orderRepository.findOne.mockResolvedValue(mockOrder);

      await expect(
        service.applyWalletChange(captainId, orderId, { amountYer: 5000 }),
      ).rejects.toThrow();
      expect(wltService.createInternalTransfer).not.toHaveBeenCalled();
    });

    it('rejects when feature is disabled', async () => {
      process.env.VAR_DSH_WALLET_CHANGE_ENABLED = 'false';
      const mockOrder: OrderEntity = {
        id: orderId,
        customer_id: customerId,
        captain_id: captainId,
        status: OrderStatus.DELIVERED,
        payment_method: PaymentMethod.CASH,
        pricing: {
          subtotal: { amount: '3500', currency: 'YER' },
          total: { amount: '3500', currency: 'YER' },
        },
      } as unknown as OrderEntity;
      orderRepository.findOne.mockResolvedValue(mockOrder);

      await expect(
        service.applyWalletChange(captainId, orderId, { amountYer: 500 }),
      ).rejects.toThrow();
      expect(wltService.createInternalTransfer).not.toHaveBeenCalled();
    });
  });
});
