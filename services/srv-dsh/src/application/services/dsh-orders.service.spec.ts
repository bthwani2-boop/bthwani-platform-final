import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DshOrdersService } from './dsh-orders.service';
import { OrderRepository } from '../../infrastructure/repositories/order.repository';
import { DshIncentivesService } from './dsh-incentives.service';
import { OrderEntity, OrderStatus, PaymentMethod, PaymentStatus } from '../../infrastructure/entities/order.entity';
import { CreateOrderDto } from '../../interfaces/dto/create-order.dto';
import { ListOrdersDto } from '../../interfaces/dto/list-orders.dto';

describe('DshOrdersService', () => {
  let service: DshOrdersService;
  let orderRepository: jest.Mocked<OrderRepository>;
  let incentivesService: jest.Mocked<DshIncentivesService>;

  const mockOrder: OrderEntity = {
    id: 'order-123',
    customer_id: 'customer-456',
    payment_method: PaymentMethod.CASH,
    payment_status: PaymentStatus.PENDING,
    status: OrderStatus.PENDING,
    items: [{
      sku: 'item-1',
      quantity: 2,
    }],
    pricing: {
      subtotal: { amount: '20.00', currency: 'SAR' },
      delivery_fee: { amount: '5.00', currency: 'SAR' },
      total: { amount: '25.00', currency: 'SAR' },
    },
    created_at: new Date(),
    updated_at: new Date(),
  } as OrderEntity;

  beforeEach(async () => {
    orderRepository = {
      findByIdempotencyKey: jest.fn(),
      create: jest.fn(),
      findOne: jest.fn(),
      findByCustomerId: jest.fn(),
      findByStatus: jest.fn(),
    } as any;

    incentivesService = {
      calculateIncentives: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DshOrdersService,
        {
          provide: OrderRepository,
          useValue: orderRepository,
        },
        {
          provide: DshIncentivesService,
          useValue: incentivesService,
        },
        {
          provide: 'WltService',
          useValue: { validatePayment: jest.fn(), processPayment: jest.fn() },
        },
        {
          provide: 'PricingService',
          useValue: { calculatePricing: jest.fn() },
        },
        {
          provide: 'CatalogService',
          useValue: { validateProducts: jest.fn() },
        },
        {
          provide: 'LoggerService',
          useValue: { log: jest.fn(), error: jest.fn(), warn: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<DshOrdersService>(DshOrdersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createOrder', () => {
    const createOrderDto: CreateOrderDto = {
      items: [{
        sku: 'item-1',
        quantity: 2,
      }],
      delivery_address: {
        street: '123 Main St',
        city: 'Test City',
        location: { lat: 40.7128, lon: -74.0060 },
      },
      payment_method: 'cash',
    };

    it('should create order successfully', async () => {
      // Arrange
      const idempotencyKey = 'idemp-123';
      const customerId = 'customer-456';

      orderRepository.findByIdempotencyKey.mockResolvedValue(null);
      orderRepository.create.mockResolvedValue(mockOrder);

      // Act
      const result = await service.createOrder(createOrderDto, idempotencyKey, customerId);

      // Assert
      expect(result).toBeDefined();
      expect(orderRepository.findByIdempotencyKey).toHaveBeenCalledWith(idempotencyKey);
      expect(orderRepository.create).toHaveBeenCalled();
    });

    it('should return existing order for idempotent request', async () => {
      // Arrange
      const idempotencyKey = 'idemp-123';
      const customerId = 'customer-456';

      orderRepository.findByIdempotencyKey.mockResolvedValue(mockOrder);

      // Act
      const result = await service.createOrder(createOrderDto, idempotencyKey, customerId);

      // Assert
      expect(result).toBe(mockOrder);
      expect(orderRepository.findByIdempotencyKey).toHaveBeenCalledWith(idempotencyKey);
      expect(orderRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('getOrder', () => {
    it('should return order if found', async () => {
      // Arrange
      const orderId = 'order-123';
      orderRepository.findOne.mockResolvedValue(mockOrder);

      // Act
      const result = await service.getOrder(orderId);

      // Assert
      expect(result).toBe(mockOrder);
      expect(orderRepository.findOne).toHaveBeenCalledWith(orderId);
    });

    it('should throw NotFoundException if order not found', async () => {
      // Arrange
      const orderId = 'order-123';
      orderRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.getOrder(orderId)).rejects.toThrow(NotFoundException);
      expect(orderRepository.findOne).toHaveBeenCalledWith(orderId);
    });
  });

  describe('listOrders', () => {
    it('should return orders by customer', async () => {
      // Arrange
      const listDto: ListOrdersDto = {
        limit: 10,
      };
      const mockOrders = [mockOrder];

      orderRepository.findByCustomerId.mockResolvedValue(mockOrders);

      // Act
      const result = await service.listOrders(listDto, 'customer-456');

      // Assert
      expect(result).toEqual(mockOrders);
      expect(orderRepository.findByCustomerId).toHaveBeenCalledWith(
        'customer-456',
        undefined,
        10
      );
    });
  });
});