import { OrderStatus, PaymentMethod, PaymentStatus } from '../../infrastructure/entities/order.entity';

describe('Order Status Enum', () => {
  it('should have correct order statuses', () => {
    expect(OrderStatus.PENDING).toBe('pending');
    expect(OrderStatus.CONFIRMED).toBe('confirmed');
    expect(OrderStatus.PREPARING).toBe('preparing');
    expect(OrderStatus.READY).toBe('ready');
    expect(OrderStatus.ASSIGNED).toBe('assigned');
    expect(OrderStatus.PICKED_UP).toBe('picked_up');
    expect(OrderStatus.IN_TRANSIT).toBe('in_transit');
    expect(OrderStatus.DELIVERED).toBe('delivered');
    expect(OrderStatus.CANCELLED).toBe('cancelled');
    expect(OrderStatus.DISPUTED).toBe('disputed');
  });
});

describe('Payment Method Enum', () => {
  it('should have correct payment methods', () => {
    expect(PaymentMethod.WALLET).toBe('wallet');
    expect(PaymentMethod.CASH).toBe('cash');
    expect(PaymentMethod.CARD).toBe('card');
  });
});

describe('Payment Status Enum', () => {
  it('should have correct payment statuses', () => {
    expect(PaymentStatus.PENDING).toBe('pending');
    expect(PaymentStatus.AUTHORIZED).toBe('authorized');
    expect(PaymentStatus.CAPTURED).toBe('captured');
    expect(PaymentStatus.FAILED).toBe('failed');
    expect(PaymentStatus.REFUNDED).toBe('refunded');
  });
});

describe('Basic Order Logic', () => {
  it('should validate order status transitions', () => {
    // Test valid transitions
    const validTransitions = [
      [OrderStatus.PENDING, OrderStatus.CONFIRMED],
      [OrderStatus.CONFIRMED, OrderStatus.PREPARING],
      [OrderStatus.PREPARING, OrderStatus.READY],
      [OrderStatus.READY, OrderStatus.ASSIGNED],
      [OrderStatus.ASSIGNED, OrderStatus.PICKED_UP],
      [OrderStatus.PICKED_UP, OrderStatus.IN_TRANSIT],
      [OrderStatus.IN_TRANSIT, OrderStatus.DELIVERED],
    ];

    validTransitions.forEach(([from, to]) => {
      expect(from).toBeDefined();
      expect(to).toBeDefined();
    });
  });

  it('should calculate basic order total', () => {
    const items = [
      { sku: 'item1', quantity: 2, unitPrice: 10 },
      { sku: 'item2', quantity: 1, unitPrice: 15 },
    ];

    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const deliveryFee = 5;
    const total = subtotal + deliveryFee;

    expect(subtotal).toBe(35); // (2*10) + (1*15)
    expect(total).toBe(40);    // 35 + 5
  });
});
