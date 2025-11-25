import { Test, TestingModule } from '@nestjs/testing';
import { OrderRepository } from './order.repository';
import { OrderEntity, OrderStatus, PaymentMethod, PaymentStatus } from '../entities/order.entity';
import { TestDatabase } from '../../tests/test-setup';

describe('OrderRepository', () => {
  let repository: OrderRepository;
  let entityManager: any;

  const mockOrder: OrderEntity = {
    id: 'order-123',
    customerId: 'customer-456',
    storeId: 'store-789',
    idempotencyKey: 'idemp-123',
    items: [{
      sku: 'item-1',
      quantity: 2,
      unitPrice: 10.00,
      totalPrice: 20.00,
    }],
    totalAmount: 25.00,
    status: OrderStatus.PLACED,
    paymentMethod: PaymentMethod.CASH,
    paymentStatus: PaymentStatus.PENDING,
    pricing: {
      subtotal: 20.00,
      deliveryFee: 5.00,
      tax: 0.00,
      total: 25.00,
      adjustments: [],
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  } as OrderEntity;

  beforeAll(async () => {
    entityManager = await TestDatabase.setup();
  });

  afterAll(async () => {
    await TestDatabase.teardown();
  });

  beforeEach(async () => {
    await TestDatabase.clear();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderRepository,
        {
          provide: 'EntityManager',
          useValue: entityManager,
        },
      ],
    }).compile();

    repository = module.get<OrderRepository>(OrderRepository);
  });

  describe('create', () => {
    it('should create and save order', async () => {
      // Act
      const result = await repository.create(mockOrder);

      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe('order-123');
      expect(result.customerId).toBe('customer-456');
      expect(result.status).toBe(OrderStatus.PLACED);
    });
  });

  describe('findOne', () => {
    it('should find order by id', async () => {
      // Arrange
      await repository.create(mockOrder);

      // Act
      const result = await repository.findOne('order-123');

      // Assert
      expect(result).toBeDefined();
      expect(result?.id).toBe('order-123');
      expect(result?.customerId).toBe('customer-456');
    });

    it('should return null if order not found', async () => {
      // Act
      const result = await repository.findOne('non-existent');

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('findByIdempotencyKey', () => {
    it('should find order by idempotency key', async () => {
      // Arrange
      await repository.create(mockOrder);

      // Act
      const result = await repository.findByIdempotencyKey('idemp-123');

      // Assert
      expect(result).toBeDefined();
      expect(result?.id).toBe('order-123');
      expect(result?.idempotencyKey).toBe('idemp-123');
    });

    it('should return null if no order with idempotency key', async () => {
      // Act
      const result = await repository.findByIdempotencyKey('non-existent');

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('findByCustomerId', () => {
    it('should find orders by customer id', async () => {
      // Arrange
      const order1 = { ...mockOrder, id: 'order-1' };
      const order2 = { ...mockOrder, id: 'order-2' };
      await repository.create(order1);
      await repository.create(order2);

      // Act
      const results = await repository.findByCustomerId('customer-456', undefined, 10);

      // Assert
      expect(results).toHaveLength(2);
      expect(results[0].customerId).toBe('customer-456');
      expect(results[1].customerId).toBe('customer-456');
    });

    it('should respect limit parameter', async () => {
      // Arrange
      const order1 = { ...mockOrder, id: 'order-1' };
      const order2 = { ...mockOrder, id: 'order-2' };
      await repository.create(order1);
      await repository.create(order2);

      // Act
      const results = await repository.findByCustomerId('customer-456', undefined, 1);

      // Assert
      expect(results).toHaveLength(1);
    });

    it('should handle cursor pagination', async () => {
      // Arrange
      const now = new Date();
      const order1 = { ...mockOrder, id: 'order-1', createdAt: new Date(now.getTime() - 1000) };
      const order2 = { ...mockOrder, id: 'order-2', createdAt: now };
      await repository.create(order1);
      await repository.create(order2);

      // Act - get orders after order1's timestamp
      const results = await repository.findByCustomerId('customer-456', order1.createdAt.toISOString(), 10);

      // Assert - should only return order2
      expect(results).toHaveLength(1);
      expect(results[0].id).toBe('order-2');
    });
  });

  describe('findByStatus', () => {
    it('should find orders by status', async () => {
      // Arrange
      const placedOrder = { ...mockOrder, id: 'order-1', status: OrderStatus.PLACED };
      const confirmedOrder = { ...mockOrder, id: 'order-2', status: OrderStatus.CONFIRMED };
      await repository.create(placedOrder);
      await repository.create(confirmedOrder);

      // Act
      const results = await repository.findByStatus(OrderStatus.PLACED, 10);

      // Assert
      expect(results).toHaveLength(1);
      expect(results[0].status).toBe(OrderStatus.PLACED);
      expect(results[0].id).toBe('order-1');
    });

    it('should respect limit parameter', async () => {
      // Arrange
      const order1 = { ...mockOrder, id: 'order-1', status: OrderStatus.PLACED };
      const order2 = { ...mockOrder, id: 'order-2', status: OrderStatus.PLACED };
      await repository.create(order1);
      await repository.create(order2);

      // Act
      const results = await repository.findByStatus(OrderStatus.PLACED, 1);

      // Assert
      expect(results).toHaveLength(1);
    });

    it('should order by created_at DESC', async () => {
      // Arrange
      const now = new Date();
      const order1 = { ...mockOrder, id: 'order-1', status: OrderStatus.PLACED, createdAt: new Date(now.getTime() - 1000) };
      const order2 = { ...mockOrder, id: 'order-2', status: OrderStatus.PLACED, createdAt: now };
      await repository.create(order1);
      await repository.create(order2);

      // Act
      const results = await repository.findByStatus(OrderStatus.PLACED, 10);

      // Assert - should be ordered by created_at DESC (newest first)
      expect(results).toHaveLength(2);
      expect(results[0].id).toBe('order-2'); // Newer order first
      expect(results[1].id).toBe('order-1');
    });
  });
});