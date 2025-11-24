import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { DshModule } from '../../dsh.module';
import { SharedModule } from '../../../../shared/src/shared.module';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';

describe('DshOrdersService (Integration)', () => {
  let app: INestApplication;
  let testDbUrl: string;

  beforeAll(async () => {
    // Use test database
    testDbUrl = process.env.TEST_DATABASE_URL || 'postgresql://test:test@localhost:5432/bthwani_test';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        MikroOrmModule.forRoot({
          driver: PostgreSqlDriver,
          dbName: 'bthwani_test',
          user: 'test',
          password: 'test',
          host: 'localhost',
          port: 5432,
          entities: ['./dist/**/*.entity.js'],
          entitiesTs: ['./src/**/*.entity.ts'],
        }),
        SharedModule,
        DshModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // Clean up test data
    // This would be implemented based on your testing strategy
  });

  describe('/api/dsh/orders (POST)', () => {
    const createOrderDto = {
      customerId: 'test-customer-123',
      items: [
        {
          productId: 'test-product-123',
          quantity: 2,
          specialInstructions: 'Extra spicy please',
        },
      ],
      deliveryAddress: {
        street: '123 Test Street',
        city: 'Aden',
        latitude: 12.7855,
        longitude: 45.0187,
      },
      paymentMethod: {
        type: 'wallet',
        idempotencyKey: `test-key-${Date.now()}`,
      },
    };

    it('should create order successfully', () => {
      return request(app.getHttpServer())
        .post('/api/dsh/orders')
        .set('Idempotency-Key', createOrderDto.paymentMethod.idempotencyKey)
        .set('Authorization', 'Bearer test-token')
        .send(createOrderDto)
        .expect(201)
        .then((response) => {
          expect(response.body).toHaveProperty('id');
          expect(response.body.status).toBe('confirmed');
          expect(response.body.customerId).toBe(createOrderDto.customerId);
          expect(response.body.total).toBeGreaterThan(0);
        });
    });

    it('should handle idempotent requests', async () => {
      const idempotencyKey = `idempotent-test-${Date.now()}`;

      // First request
      const response1 = await request(app.getHttpServer())
        .post('/api/dsh/orders')
        .set('Idempotency-Key', idempotencyKey)
        .set('Authorization', 'Bearer test-token')
        .send(createOrderDto)
        .expect(201);

      // Second request with same key
      const response2 = await request(app.getHttpServer())
        .post('/api/dsh/orders')
        .set('Idempotency-Key', idempotencyKey)
        .set('Authorization', 'Bearer test-token')
        .send(createOrderDto)
        .expect(200);

      // Should return same order
      expect(response1.body.id).toBe(response2.body.id);
    });

    it('should validate required fields', () => {
      return request(app.getHttpServer())
        .post('/api/dsh/orders')
        .set('Authorization', 'Bearer test-token')
        .send({})
        .expect(400)
        .then((response) => {
          expect(response.body.message).toContain('customerId');
          expect(response.body.message).toContain('items');
        });
    });

    it('should validate stock availability', () => {
      const outOfStockOrder = {
        ...createOrderDto,
        items: [
          {
            productId: 'out-of-stock-product',
            quantity: 1000, // More than available stock
            specialInstructions: '',
          },
        ],
      };

      return request(app.getHttpServer())
        .post('/api/dsh/orders')
        .set('Authorization', 'Bearer test-token')
        .send(outOfStockOrder)
        .expect(400)
        .then((response) => {
          expect(response.body.message).toContain('stock');
        });
    });

    it('should handle payment failures', () => {
      const orderWithFailedPayment = {
        ...createOrderDto,
        paymentMethod: {
          type: 'wallet',
          idempotencyKey: `failed-payment-${Date.now()}`,
        },
      };

      return request(app.getHttpServer())
        .post('/api/dsh/orders')
        .set('Authorization', 'Bearer test-token')
        .send(orderWithFailedPayment)
        .expect(400)
        .then((response) => {
          expect(response.body.message).toContain('payment');
        });
    });
  });

  describe('/api/dsh/orders/:id (GET)', () => {
    let testOrderId: string;

    beforeAll(async () => {
      // Create a test order first
      const response = await request(app.getHttpServer())
        .post('/api/dsh/orders')
        .set('Idempotency-Key', `test-order-${Date.now()}`)
        .set('Authorization', 'Bearer test-token')
        .send({
          customerId: 'test-customer-123',
          items: [
            {
              productId: 'test-product-123',
              quantity: 1,
            },
          ],
          deliveryAddress: {
            street: '123 Test Street',
            city: 'Aden',
            latitude: 12.7855,
            longitude: 45.0187,
          },
          paymentMethod: {
            type: 'wallet',
            idempotencyKey: `test-order-key-${Date.now()}`,
          },
        });

      testOrderId = response.body.id;
    });

    it('should return order details', () => {
      return request(app.getHttpServer())
        .get(`/api/dsh/orders/${testOrderId}`)
        .set('Authorization', 'Bearer test-token')
        .expect(200)
        .then((response) => {
          expect(response.body.id).toBe(testOrderId);
          expect(response.body).toHaveProperty('customerId');
          expect(response.body).toHaveProperty('status');
          expect(response.body).toHaveProperty('items');
          expect(response.body).toHaveProperty('total');
        });
    });

    it('should return 404 for non-existent order', () => {
      return request(app.getHttpServer())
        .get('/api/dsh/orders/non-existent-id')
        .set('Authorization', 'Bearer test-token')
        .expect(404);
    });

    it('should handle unauthorized access', () => {
      return request(app.getHttpServer())
        .get(`/api/dsh/orders/${testOrderId}`)
        .set('Authorization', 'Bearer wrong-token')
        .expect(401);
    });
  });

  describe('/api/dsh/orders/:id/status (PUT)', () => {
    let testOrderId: string;

    beforeAll(async () => {
      // Create a test order
      const response = await request(app.getHttpServer())
        .post('/api/dsh/orders')
        .set('Idempotency-Key', `status-test-${Date.now()}`)
        .set('Authorization', 'Bearer test-token')
        .send({
          customerId: 'test-customer-123',
          items: [
            {
              productId: 'test-product-123',
              quantity: 1,
            },
          ],
          deliveryAddress: {
            street: '123 Test Street',
            city: 'Aden',
            latitude: 12.7855,
            longitude: 45.0187,
          },
          paymentMethod: {
            type: 'wallet',
            idempotencyKey: `status-test-key-${Date.now()}`,
          },
        });

      testOrderId = response.body.id;
    });

    it('should update order status', () => {
      return request(app.getHttpServer())
        .put(`/api/dsh/orders/${testOrderId}/status`)
        .set('Authorization', 'Bearer test-token')
        .send({
          status: 'preparing',
          captainId: 'test-captain-123',
        })
        .expect(200)
        .then((response) => {
          expect(response.body.status).toBe('preparing');
          expect(response.body.captainId).toBe('test-captain-123');
        });
    });

    it('should capture payment on delivery', () => {
      return request(app.getHttpServer())
        .put(`/api/dsh/orders/${testOrderId}/status`)
        .set('Authorization', 'Bearer test-token')
        .send({
          status: 'delivered',
          captainId: 'test-captain-123',
        })
        .expect(200)
        .then((response) => {
          expect(response.body.status).toBe('delivered');
          // Payment should be captured automatically
        });
    });

    it('should handle invalid status transitions', () => {
      return request(app.getHttpServer())
        .put(`/api/dsh/orders/${testOrderId}/status`)
        .set('Authorization', 'Bearer test-token')
        .send({
          status: 'invalid_status',
        })
        .expect(400);
    });
  });

  describe('/api/dsh/orders/nearby (GET)', () => {
    it('should return nearby orders for captain', () => {
      return request(app.getHttpServer())
        .get('/api/dsh/orders/nearby')
        .query({
          latitude: 12.7855,
          longitude: 45.0187,
          radius: 5000,
        })
        .set('Authorization', 'Bearer captain-token')
        .expect(200)
        .then((response) => {
          expect(Array.isArray(response.body)).toBe(true);
          if (response.body.length > 0) {
            expect(response.body[0]).toHaveProperty('id');
            expect(response.body[0]).toHaveProperty('distance');
            expect(response.body[0]).toHaveProperty('status');
          }
        });
    });

    it('should filter by captain preferences', () => {
      return request(app.getHttpServer())
        .get('/api/dsh/orders/nearby')
        .query({
          latitude: 12.7855,
          longitude: 45.0187,
          radius: 5000,
          vehicleType: 'motorcycle',
          specialties: 'food',
        })
        .set('Authorization', 'Bearer captain-token')
        .expect(200);
    });
  });

  describe('Rate Limiting', () => {
    it('should handle rate limiting', async () => {
      const requests = Array(150).fill().map(() =>
        request(app.getHttpServer())
          .post('/api/dsh/orders')
          .set('Authorization', 'Bearer test-token')
          .send({
            customerId: 'test-customer-123',
            items: [{ productId: 'test-product-123', quantity: 1 }],
            deliveryAddress: {
              street: '123 Test Street',
              city: 'Aden',
              latitude: 12.7855,
              longitude: 45.0187,
            },
            paymentMethod: {
              type: 'wallet',
              idempotencyKey: `rate-limit-test-${Date.now()}-${Math.random()}`,
            },
          })
      );

      const responses = await Promise.allSettled(requests);

      const rateLimitedResponses = responses.filter(
        (result) => result.status === 'fulfilled' && result.value.status === 429
      );

      // Should have some rate limited responses
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });
  });

  describe('Security Tests', () => {
    it('should prevent SQL injection', () => {
      return request(app.getHttpServer())
        .post('/api/dsh/orders')
        .set('Authorization', 'Bearer test-token')
        .send({
          customerId: "'; DROP TABLE orders; --",
          items: [{ productId: 'test-product-123', quantity: 1 }],
          deliveryAddress: {
            street: '123 Test Street',
            city: 'Aden',
            latitude: 12.7855,
            longitude: 45.0187,
          },
          paymentMethod: {
            type: 'wallet',
            idempotencyKey: `sql-injection-test-${Date.now()}`,
          },
        })
        .expect(400)
        .then((response) => {
          expect(response.body.message).toContain('validation');
        });
    });

    it('should prevent XSS attacks', () => {
      return request(app.getHttpServer())
        .post('/api/dsh/orders')
        .set('Authorization', 'Bearer test-token')
        .send({
          customerId: 'test-customer-123',
          items: [{
            productId: 'test-product-123',
            quantity: 1,
            specialInstructions: '<script>alert("xss")</script>',
          }],
          deliveryAddress: {
            street: '123 Test Street',
            city: 'Aden',
            latitude: 12.7855,
            longitude: 45.0187,
          },
          paymentMethod: {
            type: 'wallet',
            idempotencyKey: `xss-test-${Date.now()}`,
          },
        })
        .expect(400);
    });
  });

  describe('Performance Tests', () => {
    it('should handle concurrent requests', async () => {
      const concurrentRequests = Array(10).fill().map(() =>
        request(app.getHttpServer())
          .get('/api/dsh/orders/nearby')
          .query({
            latitude: 12.7855,
            longitude: 45.0187,
            radius: 5000,
          })
          .set('Authorization', 'Bearer captain-token')
      );

      const startTime = Date.now();
      const responses = await Promise.all(concurrentRequests);
      const endTime = Date.now();

      const avgResponseTime = (endTime - startTime) / concurrentRequests.length;

      // Should respond within reasonable time
      expect(avgResponseTime).toBeLessThan(1000); // Less than 1 second per request

      responses.forEach((response) => {
        expect(response.status).toBe(200);
      });
    });

    it('should cache frequently accessed data', async () => {
      // First request
      const response1 = await request(app.getHttpServer())
        .get('/api/dsh/orders/test-order-123')
        .set('Authorization', 'Bearer test-token');

      // Second request (should be cached)
      const startTime = Date.now();
      const response2 = await request(app.getHttpServer())
        .get('/api/dsh/orders/test-order-123')
        .set('Authorization', 'Bearer test-token');
      const endTime = Date.now();

      // Cached response should be faster
      expect(endTime - startTime).toBeLessThan(100); // Less than 100ms for cached response
      expect(response2.status).toBe(200);
    });
  });
});
