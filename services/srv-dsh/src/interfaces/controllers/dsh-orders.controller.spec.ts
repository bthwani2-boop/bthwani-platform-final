import { Test, TestingModule } from '@nestjs/testing';
import { DshOrdersController } from './dsh-orders.controller';
import { DshOrdersService } from '../../application/services/dsh-orders.service';
import { CreateOrderDto } from '../dto/create-order.dto';
import { ListOrdersDto } from '../dto/list-orders.dto';
import { OrderEntity, OrderStatus, PaymentMethod } from '../../infrastructure/entities/order.entity';

describe('DshOrdersController', () => {
  let controller: DshOrdersController;
  let service: jest.Mocked<DshOrdersService>;

  const mockOrder: OrderEntity = {
    id: 'order-123',
    customerId: 'customer-456',
    storeId: 'store-789',
    items: [{
      sku: 'item-1',
      quantity: 2,
      unitPrice: 10.00,
      totalPrice: 20.00,
    }],
    totalAmount: 25.00,
    status: OrderStatus.PLACED,
    paymentMethod: PaymentMethod.CASH,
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

  beforeEach(async () => {
    const mockService = {
      createOrder: jest.fn(),
      getOrder: jest.fn(),
      listOrders: jest.fn(),
      updateOrderStatus: jest.fn(),
      cancelOrder: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DshOrdersController],
      providers: [
        {
          provide: DshOrdersService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<DshOrdersController>(DshOrdersController);
    service = module.get(DshOrdersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createOrder', () => {
    it('should create order successfully', async () => {
      // Arrange
      const createOrderDto: CreateOrderDto = {
        storeId: 'store-789',
        items: [{
          sku: 'item-1',
          quantity: 2,
        }],
        paymentMethod: PaymentMethod.CASH,
        deliveryAddress: {
          street: '123 Main St',
          city: 'Test City',
          coordinates: [40.7128, -74.0060],
        },
      };

      const mockRequest = {
        headers: { 'idempotency-key': 'idemp-123' },
        user: { id: 'customer-456' },
      };

      service.createOrder.mockResolvedValue(mockOrder);

      // Act
      const result = await controller.createOrder(createOrderDto, mockRequest as any);

      // Assert
      expect(result).toBe(mockOrder);
      expect(service.createOrder).toHaveBeenCalledWith(
        createOrderDto,
        'idemp-123',
        'customer-456'
      );
    });
  });

  describe('getOrder', () => {
    it('should return order by id', async () => {
      // Arrange
      const orderId = 'order-123';
      service.getOrder.mockResolvedValue(mockOrder);

      // Act
      const result = await controller.getOrder(orderId);

      // Assert
      expect(result).toBe(mockOrder);
      expect(service.getOrder).toHaveBeenCalledWith(orderId);
    });
  });

  describe('listOrders', () => {
    it('should return paginated orders', async () => {
      // Arrange
      const listDto: ListOrdersDto = {
        customerId: 'customer-456',
        page: 1,
        limit: 10,
      };

      const mockResponse = {
        data: [mockOrder],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      const mockRequest = {
        user: { id: 'customer-456' },
      };

      service.listOrders.mockResolvedValue(mockResponse);

      // Act
      const result = await controller.listOrders(listDto, mockRequest as any);

      // Assert
      expect(result).toEqual(mockResponse);
      expect(service.listOrders).toHaveBeenCalledWith({
        ...listDto,
        customerId: 'customer-456',
      });
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status', async () => {
      // Arrange
      const orderId = 'order-123';
      const newStatus = OrderStatus.CONFIRMED;

      const updatedOrder = { ...mockOrder, status: newStatus };
      service.updateOrderStatus.mockResolvedValue(updatedOrder);

      // Act
      const result = await controller.updateOrderStatus(orderId, { status: newStatus });

      // Assert
      expect(result).toBe(updatedOrder);
      expect(service.updateOrderStatus).toHaveBeenCalledWith(orderId, newStatus);
    });
  });

  describe('cancelOrder', () => {
    it('should cancel order', async () => {
      // Arrange
      const orderId = 'order-123';
      const cancelledOrder = { ...mockOrder, status: OrderStatus.CANCELLED };

      service.cancelOrder.mockResolvedValue(cancelledOrder);

      // Act
      const result = await controller.cancelOrder(orderId);

      // Assert
      expect(result).toBe(cancelledOrder);
      expect(service.cancelOrder).toHaveBeenCalledWith(orderId);
    });
  });
});
